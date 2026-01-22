import { prisma } from "@/lib/prisma";

export interface DigestData {
  teamId: string;
  teamName: string;
  weekStart: string;
  weekEnd: string;
  totalCommits: number;
  previousTotalCommits: number;
  activeUsers: number;
  topUsers: Array<{ name: string; email: string; commits: number }>;
  isBelowThreshold?: boolean;
  isAboveThreshold?: boolean;
  minVelocity?: number | null;
  maxVelocity?: number | null;
}

export async function computeDigest(
  teamId: string,
  start: Date,
  end: Date
): Promise<DigestData> {
  // Fetch team metadata
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { name: true },
  });

  if (!team) {
    throw new Error(`Team not found: ${teamId}`);
  }

  // Query commit records for the team within the date range
  const commits = await prisma.commitRecord.findMany({
    where: {
      repository: {
        teamId,
      },
      committedAt: {
        gte: start,
        lte: end,
      },
    },
    include: {
      repository: true,
    },
  });

  // Group commits by author email
  const userMap = new Map<string, { name: string; email: string; commits: number }>();

  for (const commit of commits) {
    const key = commit.authorEmail;
    const existing = userMap.get(key);
    if (existing) {
      existing.commits += 1;
    } else {
      userMap.set(key, {
        name: commit.authorName,
        email: commit.authorEmail,
        commits: 1,
      });
    }
  }

  const totalCommits = commits.length;
  const activeUsers = userMap.size;

  // Sort top users by commit count descending and take top 10
  const topUsers = Array.from(userMap.values())
    .sort((a, b) => b.commits - a.commits)
    .slice(0, 10);

  // Compute previous period by shifting the window
  const duration = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime());
  const prevStart = new Date(prevEnd.getTime() - duration);

  const previousTotalCommits = await prisma.commitRecord.count({
    where: {
      repository: {
        teamId,
      },
      committedAt: {
        gte: prevStart,
        lte: prevEnd,
      },
    },
  });

  const weekStart = start.toISOString().split("T")[0];
  const weekEnd = end.toISOString().split("T")[0];

  return {
    teamId,
    teamName: team.name,
    weekStart,
    weekEnd,
    totalCommits,
    previousTotalCommits,
    activeUsers,
    topUsers,
  };
}
