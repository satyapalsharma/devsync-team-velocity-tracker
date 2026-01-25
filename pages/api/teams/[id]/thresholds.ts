import type { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "next-auth/react";
import { prisma } from "src/lib/prisma";
import { successResponse, errorResponse } from "src/lib/api-response";
import { AppError } from "src/lib/errors";
import { UserRole } from "src/types/enums";

interface ThresholdBody {
  minVelocity?: number | null;
  maxVelocity?: number | null;
}

async function isTeamAdmin(teamId: string, userId: string): Promise<boolean> {
  const membership = await prisma.teamMembership.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
  });

  if (!membership) return false;

  return membership.role === UserRole.ADMIN || membership.role === UserRole.OWNER;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession({ req });

  if (!session?.user?.id) {
    return errorResponse(new AppError("Unauthorized", 401), res);
  }

  const { id: teamId } = req.query;

  if (typeof teamId !== "string") {
    return errorResponse(new AppError("Invalid team ID", 400), res);
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId },
  });

  if (!team) {
    return errorResponse(new AppError("Team not found", 404), res);
  }

  const isAdmin = await isTeamAdmin(teamId, session.user.id);
  if (!isAdmin) {
    return errorResponse(new AppError("Forbidden: team admin access required", 403), res);
  }

  if (req.method === "PATCH") {
    try {
      const body = req.body as ThresholdBody;

      const { minVelocity, maxVelocity } = body;

      // Validate types if provided
      if (
        minVelocity !== undefined &&
        minVelocity !== null &&
        typeof minVelocity !== "number"
      ) {
        return errorResponse(new AppError("minVelocity must be a number", 400), res);
      }

      if (
        maxVelocity !== undefined &&
        maxVelocity !== null &&
        typeof maxVelocity !== "number"
      ) {
        return errorResponse(new AppError("maxVelocity must be a number", 400), res);
      }

      // Validate non-negative
      if (minVelocity !== undefined && minVelocity !== null && minVelocity < 0) {
        return errorResponse(
          new AppError("minVelocity must be greater than or equal to 0", 400),
          res
        );
      }

      if (maxVelocity !== undefined && maxVelocity !== null && maxVelocity < 0) {
        return errorResponse(
          new AppError("maxVelocity must be greater than or equal to 0", 400),
          res
        );
      }

      // Validate min <= max if both present
      if (
        minVelocity !== undefined &&
        minVelocity !== null &&
        maxVelocity !== undefined &&
        maxVelocity !== null &&
        minVelocity > maxVelocity
      ) {
        return errorResponse(
          new AppError("minVelocity must be less than or equal to maxVelocity", 400),
          res
        );
      }

      const updatedTeam = await prisma.team.update({
        where: { id: teamId },
        data: {
          minVelocity,
          maxVelocity,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          minVelocity: true,
          maxVelocity: true,
          updatedAt: true,
        },
      });

      return successResponse(updatedTeam, res);
    } catch (error) {
      console.error("Error updating thresholds:", error);
      return errorResponse(new AppError("Failed to update thresholds", 500), res);
    }
  }

  return errorResponse(new AppError("Method not allowed", 405), res);
}
