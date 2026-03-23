import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../src/lib/prisma';
import { jsonResponse, successResponse, errorResponse } from '../../src/lib/api-response';
import { BadRequestError, ForbiddenError, UnauthorizedError } from '../../src/lib/errors';
import { UserVelocityMetric } from '../../src/types/velocity';

function requireAuth(req: NextApiRequest): { id: string; email: string; name: string } {
  const authenticatedReq = req as NextApiRequest & {
    user?: { id: string; email: string; name: string };
  };
  if (!authenticatedReq.user) {
    throw new UnauthorizedError('You must be signed in');
  }
  return authenticatedReq.user;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = requireAuth(req);
    const { teamId, startDate, endDate, userId } = req.query;

    if (!teamId || typeof teamId !== 'string') {
      return errorResponse(new BadRequestError('teamId is required'), res);
    }

    // Check team membership
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: user.id,
      },
    });

    if (!membership) {
      return errorResponse(new ForbiddenError('You are not a member of this team'), res);
    }

    // Parse dates
    const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate as string) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return errorResponse(new BadRequestError('Invalid date format'), res);
    }

    // Get team members
    const teamMembers = await prisma.teamMember.findMany({
      where: { teamId },
      include: { user: true },
    });

    const teamUserIds = teamMembers.map((m) => m.userId);
    const targetUserId = typeof userId === 'string' ? userId : null;
    const userIdsToQuery = targetUserId ? [targetUserId] : teamUserIds;

    const users: UserVelocityMetric[] = [];

    for (const uid of userIdsToQuery) {
      const teamMember = teamMembers.find((m) => m.userId === uid);
      const userName = teamMember?.user.name || 'Unknown';
      const userEmail = teamMember?.user.email || 'unknown@example.com';

      // Query commits
      const commits = await prisma.commit.count({
        where: {
          authorId: uid,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
      });

      // Query pull requests
      const pullRequests = await prisma.pullRequest.count({
        where: {
          authorId: uid,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
      });

      // Query issues
      const issues = await prisma.issue.count({
        where: {
          assigneeId: uid,
          createdAt: {
            gte: start,
            lte: end,
          },
        },
      });

      // Calculate velocity score
      const velocityScore = commits + pullRequests * 2 + issues * 3;

      const userMetric: UserVelocityMetric = {
        userId: uid,
        name: userName,
        email: userEmail,
        commits,
        pullRequests,
        issues,
        velocityScore,
      };

      // If requesting specific user, add activity by day
      if (targetUserId) {
        // Query all records in the date range
        const [allCommits, allPRs, allIssues] = await Promise.all([
          prisma.commit.findMany({
            where: {
              authorId: uid,
              createdAt: { gte: start, lte: end },
            },
            select: { createdAt: true },
          }),
          prisma.pullRequest.findMany({
            where: {
              authorId: uid,
              createdAt: { gte: start, lte: end },
            },
            select: { createdAt: true },
          }),
          prisma.issue.findMany({
            where: {
              assigneeId: uid,
              createdAt: { gte: start, lte: end },
            },
            select: { createdAt: true },
          }),
        ]);

        // Build activity map
        const activityMap = new Map<string, { commits: number; pullRequests: number; issues: number }>();
        const currentDate = new Date(start);
        while (currentDate <= end) {
          const dateStr = currentDate.toISOString().split('T')[0];
          activityMap.set(dateStr, { commits: 0, pullRequests: 0, issues: 0 });
          currentDate.setDate(currentDate.getDate() + 1);
        }

        // Count commits by day
        for (const commit of allCommits) {
          const dateStr = commit.createdAt.toISOString().split('T')[0];
          if (activityMap.has(dateStr)) {
            activityMap.get(dateStr)!.commits++;
          }
        }

        // Count PRs by day
        for (const pr of allPRs) {
          const dateStr = pr.createdAt.toISOString().split('T')[0];
          if (activityMap.has(dateStr)) {
            activityMap.get(dateStr)!.pullRequests++;
          }
        }

        // Count issues by day
        for (const issue of allIssues) {
          const dateStr = issue.createdAt.toISOString().split('T')[0];
          if (activityMap.has(dateStr)) {
            activityMap.get(dateStr)!.issues++;
          }
        }

        const activityByDay = Array.from(activityMap.entries()).map(([date, counts]) => ({
          date,
          ...counts,
        }));

        userMetric.activityByDay = activityByDay;
      }

      users.push(userMetric);
    }

    return successResponse({ users });
  } catch (error) {
    return errorResponse(error, res);
  }
}
