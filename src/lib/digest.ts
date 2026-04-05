import { Team } from '@/types/team';
import { prisma } from '@/lib/prisma';

export interface RepositorySummary {
  repository: {
    id: string;
    name: string;
    fullName: string;
  };
  commits: number;
  additions: number;
  deletions: number;
  authors: number;
}

export interface VelocitySummary {
  totalCommits: number;
  totalAdditions: number;
  totalDeletions: number;
  repositories: RepositorySummary[];
  period: string;
  startDate: Date;
  endDate: Date;
}

export interface DigestData {
  team: Team;
  summary: VelocitySummary;
  period: string;
  totalCommits: number;
  isBelowThreshold: boolean;
  isAboveThreshold: boolean;
  minThreshold?: number;
  maxThreshold?: number;
}

export async function computeDigest(teamId: string, period: string): Promise<DigestData> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
  });

  if (!team) {
    throw new Error('Team not found');
  }

  const summary = await computeVelocitySummary(teamId, period);
  const totalCommits = summary.totalCommits || 0;

  return {
    team,
    summary,
    period,
    totalCommits,
    isBelowThreshold: false,
    isAboveThreshold: false,
  };
}

async function computeVelocitySummary(teamId: string, period: string): Promise<VelocitySummary> {
  const startDate = getPeriodStartDate(period);
  const repositories = await prisma.repository.findMany({
    where: { teamId },
    select: { id: true, name: true, fullName: true },
  });
  const repositoryIds = repositories.map((r) => r.id);

  const commits = await prisma.commitRecord.findMany({
    where: {
      repositoryId: { in: repositoryIds },
      authorDate: { gte: startDate },
    },
    include: {
      repository: true,
      user: true,
    },
  });

  const repositoryMap = new Map<string, { repository: any; commits: any[] }>();

  for (const commit of commits) {
    const key = commit.repositoryId;
    if (!repositoryMap.has(key)) {
      const repoInfo = repositories.find((r) => r.id === key);
      repositoryMap.set(key, { repository: repoInfo ?? commit.repository, commits: [] });
    }
    repositoryMap.get(key)!.commits.push(commit);
  }

  const repositorySummaries: RepositorySummary[] = [];
  let totalCommits = 0;
  let totalAdditions = 0;
  let totalDeletions = 0;

  for (const [, data] of repositoryMap) {
    const repoCommits = data.commits.length;
    totalCommits += repoCommits;

    const additions = data.commits.reduce((sum: number, c: any) => sum + (c.additions || 0), 0);
    const deletions = data.commits.reduce((sum: number, c: any) => sum + (c.deletions || 0), 0);
    totalAdditions += additions;
    totalDeletions += deletions;

    repositorySummaries.push({
      repository: data.repository,
      commits: repoCommits,
      additions,
      deletions,
      authors: [...new Set(data.commits.map((c: any) => c.userId))].length,
    });
  }

  repositorySummaries.sort((a, b) => b.commits - a.commits);

  return {
    totalCommits,
    totalAdditions,
    totalDeletions,
    repositories: repositorySummaries,
    period,
    startDate,
    endDate: new Date(),
  };
}

function getPeriodStartDate(period: string): Date {
  const now = new Date();
  switch (period) {
    case 'daily':
      return new Date(now.setHours(0, 0, 0, 0));
    case 'weekly':
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - 7);
      return weekStart;
    case 'monthly':
      const monthStart = new Date(now);
      monthStart.setMonth(now.getMonth() - 1);
      return monthStart;
    default:
      return new Date(now.setDate(now.getDate() - 7));
  }
}
