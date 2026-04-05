// Velocity metrics calculation logic

import { prisma } from '@/lib/prisma';
import { DateRange, VelocityQueryInput } from '@/types/velocity';
import { formatDate } from '@/lib/time';
import { BadRequestError } from '@/lib/errors';
import { User } from '@/types/user';

export interface CommitWithAuthor {
  id: string;
  authorDate: Date;
  userId: string;
  user: User | null;
  authorName: string;
}

export interface DailyCommit {
  date: string;
  commits: number;
}

export interface UserCommit {
  userId: string;
  name: string;
  commits: number;
}

export interface VelocityResult {
  teamId: string;
  range: { start: string; end: string };
  totalCommits: number;
  activeDays: number;
  commitsPerDay: number;
  byDay: DailyCommit[];
  users: UserCommit[];
}

function parseDateRange(
  range?: string,
  startDateStr?: string,
  endDateStr?: string
): DateRange {
  const now = new Date();
  let start: Date;
  let end: Date;

  if (startDateStr && endDateStr) {
    start = new Date(startDateStr + 'T00:00:00.000Z');
    end = new Date(endDateStr + 'T23:59:59.999Z');

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new BadRequestError(
        'Invalid date format. Use YYYY-MM-DD for startDate and endDate.'
      );
    }

    if (start > end) {
      throw new BadRequestError('startDate must be before or equal to endDate.');
    }
  } else if (range) {
    switch (range) {
      case '7d':
        start = new Date(now);
        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setHours(23, 59, 59, 999);
        break;
      case '30d':
        start = new Date(now);
        start.setDate(now.getDate() - 29);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setHours(23, 59, 59, 999);
        break;
      case '90d':
        start = new Date(now);
        start.setDate(now.getDate() - 89);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setHours(23, 59, 59, 999);
        break;
      default:
        throw new BadRequestError(`Invalid range. Use '7d', '30d', or '90d'.`);
    }
  } else {
    start = new Date(now);
    start.setDate(now.getDate() - 29);
    start.setHours(0, 0, 0, 0);
    end = new Date(now);
    end.setHours(23, 59, 59, 999);
  }

  return { start, end };
}

async function getCommitsForTeam(
  teamId: string,
  start: Date,
  end: Date
): Promise<CommitWithAuthor[]> {
  const memberships = await prisma.teamMembership.findMany({
    where: { teamId },
    select: { userId: true },
  });

  const memberIds = memberships.map((m) => m.userId);

  if (memberIds.length === 0) {
    return [];
  }

  const commits = await prisma.commitRecord.findMany({
    where: {
      userId: { in: memberIds },
      authorDate: { gte: start, lte: end },
    },
    include: {
      user: true,
    },
    orderBy: { authorDate: 'asc' },
  });

  return commits as unknown as CommitWithAuthor[];
}

function aggregateByDay(commits: CommitWithAuthor[]): DailyCommit[] {
  const dayMap = new Map<string, number>();

  for (const commit of commits) {
    const dateKey = formatDate(commit.authorDate);
    dayMap.set(dateKey, (dayMap.get(dateKey) || 0) + 1);
  }

  return Array.from(dayMap.entries())
    .map(([date, commits]) => ({ date, commits }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function aggregateByUser(commits: CommitWithAuthor[]): UserCommit[] {
  const userMap = new Map<string, { name: string; count: number }>();

  for (const commit of commits) {
    const userId = commit.userId;
    const name = commit.user?.name || commit.authorName || 'Unknown';
    const current = userMap.get(userId);
    if (current) {
      current.count++;
    } else {
      userMap.set(userId, { name, count: 1 });
    }
  }

  return Array.from(userMap.entries())
    .map(([userId, { name, count }]) => ({ userId, name, commits: count }))
    .sort((a, b) => b.commits - a.commits);
}

export async function getVelocity(
  teamId: string,
  input: VelocityQueryInput = {}
): Promise<VelocityResult> {
  const { range, startDate, endDate } = input;
  const { start, end } = parseDateRange(range, startDate, endDate);
  const commits = await getCommitsForTeam(teamId, start, end);
  const byDay = aggregateByDay(commits);
  const users = aggregateByUser(commits);
  const totalCommits = commits.length;
  const activeDays = byDay.length;
  const commitsPerDay = activeDays === 0 ? 0 : totalCommits / activeDays;

  return {
    teamId,
    range: { start: start.toISOString(), end: end.toISOString() },
    totalCommits,
    activeDays,
    commitsPerDay,
    byDay,
    users,
  };
}
