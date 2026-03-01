import { Team, VelocitySummary } from './types';
import { prisma } from './prisma';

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
    include: { members: true },
  });

  if (!team) {
    throw new Error('Team not found');
  }

  const summary = await computeVelocitySummary(teamId, period);
  const totalCommits = summary.totalCommits || 0;

  const isBelowThreshold = team.minVelocity != null && totalCommits < team.minVelocity;
  const isAboveThreshold = team.maxVelocity != null && totalCommits > team.maxVelocity;

  return {
    team,
    summary,
    period,
    totalCommits,
    isBelowThreshold,
    isAboveThreshold,
    minThreshold: team.minVelocity ?? undefined,
    maxThreshold: team.maxVelocity ?? undefined,
  };
}

async function computeVelocitySummary(teamId: string, period: string): Promise<VelocitySummary> {
  const startDate = getPeriodStartDate(period);

  const commits = await prisma.commitRecord.findMany({
    where: {
      teamId,
      createdAt: { gte: startDate },
    },
    include: {
      repository: true,
      author: true,
    },
  });

  const repositoryMap = new Map<string, { repository: any; commits: any[] }>();

  for (const commit of commits) {
    const key = commit.repositoryId;
    if (!repositoryMap.has(key)) {
      repositoryMap.set(key, { repository: commit.repository, commits: [] });
    }
    repositoryMap.get(key)!.commits.push(commit);
  }

  const repositories: any[] = [];
  let totalCommits = 0;
  let totalAdditions = 0;
  let totalDeletions = 0;

  for (const [_, data] of repositoryMap) {
    const repoCommits = data.commits.length;
    totalCommits += repoCommits;

    const additions = data.commits.reduce((sum, c) => sum + (c.additions || 0), 0);
    const deletions = data.commits.reduce((sum, c) => sum + (c.deletions || 0), 0);
    totalAdditions += additions;
    totalDeletions += deletions;

    repositories.push({
      repository: data.repository,
      commits: repoCommits,
      additions,
      deletions,
      authors: [...new Set(data.commits.map(c => c.authorId))].length,
    });
  }

  repositories.sort((a, b) => b.commits - a.commits);

  return {
    totalCommits,
    totalAdditions,
    totalDeletions,
    repositories,
    period: period as any,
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
