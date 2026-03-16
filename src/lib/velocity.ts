// Velocity metrics calculation logic

import { prisma } from "@/lib/prisma";
import { DateRange } from "@/lib/types/velocity";
import { formatDate } from "@/lib/time";
import { BadRequestError, NotFoundError } from "@/lib/errors";
import { User, TeamMembership } from "@/types/user";

export interface CommitWithAuthor {
  id: string;
  committedAt: Date;
  authorId: string | null;
  author: User | null;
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

/**
 * Parse and validate date range from query parameters.
 */
function parseDateRange(
  range?: string,
  startDateStr?: string,
  endDateStr?: string
): DateRange {
  const now = new Date();
  let start: Date;
  let end: Date;

  if (startDateStr && endDateStr) {
    // Explicit date range provided
    start = new Date(startDateStr + "T00:00:00.000Z");
    end = new Date(endDateStr + "T23:59:59.999Z");

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new BadRequestError(
        "Invalid date format. Use YYYY-MM-DD for startDate and endDate."
      );
    }

    if (start > end) {
      throw new BadRequestError("startDate must be before or equal to endDate.");
    }
  } else if (range) {
    // Relative range provided
    switch (range) {
      case "7d":
        start = new Date(now);
        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setHours(23, 59, 59, 999);
        break;
      case "30d":
        start = new Date(now);
        start.setDate(now.getDate() - 29);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setHours(23, 59, 59, 999);
        break;
      case "90d":
        start = new Date(now);
        start.setDate(now.getDate() - 89);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setHours(23, 59, 59, 999);
        break;
      default:
        throw new BadRequestError(
          "Invalid range. Use '7d', '30d', or '90d'."
        );
    }
  } else {
    // Default to last 30 days
    start = new Date(now);
    start.setDate(now.getDate() - 29);
    start.setHours(0, 0, 0, 0);
    end = new Date(now);
    end.setHours(23, 59, 59, 999);
  }

  return { start, end };
}

/**
 * Fetch commits for a specific team within a date range.
 */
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
      authorId: { in: memberIds },
      committedAt: { gte: start, lte: end },
    },
    include: {
      author: true,
    },
    orderBy: { committedAt: "asc" },
  });

  return commits as CommitWithAuthor[];
}

/**
 * Aggregate commits by day.
 */
function aggregateByDay(commits: CommitWithAuthor[]): DailyCommit[] {
  const dayMap = new Map<string, number>();

  for (const commit of commits) {
    const dateKey = formatDate(commit.committedAt);
    dayMap.set(dateKey, (dayMap.get(dateKey) || 0) + 1);
  }

  return Array.from(dayMap.entries())
    .map(([date, commits]) => ({ date, commits }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Aggregate commits by user.
 */
function aggregateByUser(commits: CommitWithAuthor[]): UserCommit[] {
  const userMap = new Map<string, { name: string; count: number }>();

  for (const commit of commits) {
    const userId = commit.authorId || "unknown";
    const name = commit.author?.name || commit.authorName || "Unknown";

    if (userMap.has(userId)) {
      const entry = userMap.get(userId)!;
      entry.count += 1;
    } else {
      userMap.set(userId, { name, count: 1 });
    }
  }

  return Array.from(userMap.entries())
    .map(([userId, { name, count }]) => ({ userId, name, commits: count }))
    .sort((a, b) => b.commits - a.commits);
}

/**
 * Calculate velocity metrics for a single team.
 */
export async function calculateTeamVelocity(
  teamId: string,
  start: Date,
  end: Date
): Promise<VelocityResult> {
  const commits = await getCommitsForTeam(teamId, start, end);

  const byDay = aggregateByDay(commits);
  const users = aggregateByUser(commits);
  const totalCommits = commits.length;
  const activeDays = byDay.length;
  const commitsPerDay =
    activeDays > 0 ? Math.round((totalCommits / activeDays) * 100) / 100 : 0;

  return {
    teamId,
    range: {
      start: formatDate(start),
      end: formatDate(end),
    },
    totalCommits,
    activeDays,
    commitsPerDay,
    byDay,
    users,
  };
}

/**
 * Calculate velocity metrics across all teams the user belongs to.
 */
export async function calculateAllTeamsVelocity(
  userId: string,
  start: Date,
  end: Date
): Promise<VelocityResult[]> {
  const memberships = await prisma.teamMembership.findMany({
    where: { userId, status: "ACTIVE" },
    select: { teamId: true },
  });

  const results: VelocityResult[] = [];

  for (const membership of memberships) {
    const result = await calculateTeamVelocity(membership.teamId, start, end);
    results.push(result);
  }

  return results;
}
