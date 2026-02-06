import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../src/lib/prisma";
import { requireAuth } from "../../src/lib/auth-middleware";
import { successResponse, errorResponse } from "../../src/lib/api-response";
import { ForbiddenError, BadRequestError, NotFoundError } from "../../src/lib/errors";
import { TeamMemberStatus } from "../../src/types/enums";

interface UserVelocityMetric {
  userId: string;
  name: string;
  email: string;
  totalCommits: number;
  totalPullRequests: number;
  totalIssues: number;
  velocityScore: number;
  activityByDay?: Array<{ date: string; value: number }>;
}

async function handler(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<void> {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    res.status(405).json(errorResponse(new Error("Method not allowed")));
    return;
  }

  const user = requireAuth(req);
  const { teamId, startDate, endDate, userId } = req.query;

  // Validate required query params
  if (!teamId || typeof teamId !== "string") {
    res.status(400).json(errorResponse(new BadRequestError("teamId is required")));
    return;
  }

  // Parse and validate dates
  let start: Date;
  let end: Date;

  if (!startDate || typeof startDate !== "string") {
    // Default to last 30 days
    end = new Date();
    start = new Date();
    start.setDate(start.getDate() - 30);
  } else {
    start = new Date(startDate);
    if (isNaN(start.getTime())) {
      res.status(400).json(errorResponse(new BadRequestError("Invalid startDate format")));
      return;
    }
  }

  if (!endDate || typeof endDate !== "string") {
    end = new Date();
  } else {
    end = new Date(endDate);
    if (isNaN(end.getTime())) {
      res.status(400).json(errorResponse(new BadRequestError("Invalid endDate format")));
      return;
    }
  }

  // Ensure start is before end
  if (start >= end) {
    res.status(400).json(errorResponse(new BadRequestError("startDate must be before endDate")));
    return;
  }

  // Verify requesting user is member of the team
  const membership = await prisma.teamMember.findFirst({
    where: {
      teamId,
      userId: user.id,
      status: TeamMemberStatus.ACTIVE,
    },
    select: { id: true },
  });

  if (!membership) {
    res.status(403).json(errorResponse(new ForbiddenError("You are not a member of this team")));
    return;
  }

  // Get all active team member user IDs
  const teamMembers = await prisma.teamMember.findMany({
    where: {
      teamId,
      status: TeamMemberStatus.ACTIVE,
    },
    select: { userId: true },
  });

  const teamUserIds = teamMembers.map((m) => m.userId);

  if (teamUserIds.length === 0) {
    res.status(200).json(successResponse([]));
    return;
  }

  // If specific userId requested, validate it belongs to the team
  const targetUserId = typeof userId === "string" ? userId : null;
  if (targetUserId && !teamUserIds.includes(targetUserId)) {
    res.status(403).json(errorResponse(new ForbiddenError("Requested user is not a member of this team")));
    return;
  }

  const userIdsToQuery = targetUserId ? [targetUserId] : teamUserIds;

  try {
    // Parallel queries for commits, PRs, and issues
    const [commitsResult, prsResult, issuesResult] = await Promise.all([
      // Commits grouped by userId
      prisma.commitRecord.groupBy({
        by: ["userId"],
        where: {
          authorDate: {
            gte: start,
            lte: end,
          },
          userId: {
            in: userIdsToQuery,
          },
        },
        _count: {
          userId: true,
        },
      }),
      // PRs grouped by authorId
      prisma.pullRequestRecord.groupBy({
        by: ["authorId"],
        where: {
          createdAt: {
            gte: start,
            lte: end,
          },
          authorId: {
            not: null,
            in: userIdsToQuery,
          },
        },
        _count: {
          authorId: true,
        },
      }),
      // Issues grouped by authorId
      prisma.issueRecord.groupBy({
        by: ["authorId"],
        where: {
          createdAt: {
            gte: start,
            lte: end,
          },
          authorId: {
            not: null,
            in: userIdsToQuery,
          },
        },
        _count: {
          authorId: true,
        },
      }),
    ]);

    // Build lookup maps
    const commitsByUser = new Map<string, number>();
    for (const item of commitsResult) {
      commitsByUser.set(item.userId, item._count.userId);
    }

    const prsByUser = new Map<string, number>();
    for (const item of prsResult) {
      if (item.authorId) {
        prsByUser.set(item.authorId, item._count.authorId);
      }
    }

    const issuesByUser = new Map<string, number>();
    for (const item of issuesResult) {
      if (item.authorId) {
        issuesByUser.set(item.authorId, item._count.authorId);
      }
    }

    // Fetch user details
    const users = await prisma.user.findMany({
      where: {
        id: {
          in: userIdsToQuery,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    // Build response
    let metrics: UserVelocityMetric[];

    if (targetUserId) {
      // Detailed response with activity by day
      const [commits, prs, issues] = await Promise.all([
        prisma.commitRecord.findMany({
          where: {
            authorDate: {
              gte: start,
              lte: end,
            },
            userId: targetUserId,
          },
          select: {
            authorDate: true,
          },
        }),
        prisma.pullRequestRecord.findMany({
          where: {
            createdAt: {
              gte: start,
              lte: end,
            },
            authorId: targetUserId,
          },
          select: {
            createdAt: true,
          },
        }),
        prisma.issueRecord.findMany({
          where: {
            createdAt: {
              gte: start,
              lte: end,
            },
            authorId: targetUserId,
          },
          select: {
            createdAt: true,
          },
        }),
      ]);

      // Aggregate by day
      const activityByDay = new Map<string, number>();

      const addDay = (date: Date) => {
        const day = date.toISOString().split("T")[0];
        activityByDay.set(day, (activityByDay.get(day) || 0) + 1);
      };

      for (const c of commits) addDay(c.authorDate);
      for (const p of prs) addDay(p.createdAt);
      for (const i of issues) addDay(i.createdAt);

      const sortedActivity = Array.from(activityByDay.entries())
        .map(([date, value]) => ({ date, value }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const userData = userMap.get(targetUserId);
      if (!userData) {
        res.status(404).json(errorResponse(new NotFoundError("User not found")));
        return;
      }

      const totalCommits = commitsByUser.get(targetUserId) || 0;
      const totalPRs = prsByUser.get(targetUserId) || 0;
      const totalIssues = issuesByUser.get(targetUserId) || 0;
      const velocityScore = totalCommits + 2 * totalPRs + 3 * totalIssues;

      metrics = [
        {
          userId: userData.id,
          name: userData.name,
          email: userData.email,
          totalCommits,
          totalPullRequests: totalPRs,
          totalIssues,
          velocityScore,
          activityByDay: sortedActivity,
        },
      ];
    } else {
      // Summary for all team members
      metrics = userIdsToQuery
        .map((uid) => {
          const userData = userMap.get(uid);
          if (!userData) return null;

          const totalCommits = commitsByUser.get(uid) || 0;
          const totalPRs = prsByUser.get(uid) || 0;
          const totalIssues = issuesByUser.get(uid) || 0;
          const velocityScore = totalCommits + 2 * totalPRs + 3 * totalIssues;

          return {
            userId: userData.id,
            name: userData.name,
            email: userData.email,
            totalCommits,
            totalPullRequests: totalPRs,
            totalIssues,
            velocityScore,
          };
        })
        .filter((m): m is UserVelocityMetric => m !== null);
    }

    res.status(200).json(successResponse(metrics));
  } catch (error) {
    console.error("Error fetching user velocity metrics:", error);
    res.status(500).json(errorResponse(new Error("Failed to fetch velocity metrics")));
  }
}

export default handler;
