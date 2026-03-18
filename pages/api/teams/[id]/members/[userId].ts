import { NextApiRequest, NextApiResponse } from "next";
import { requireAuth } from "@/lib/auth";
import { isTeamAdmin } from "@/lib/teams";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "@/lib/errors";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const user = await requireAuth(req);
    const { id, userId } = req.query;

    if (!id || typeof id !== "string" || !userId || typeof userId !== "string") {
      throw new BadRequestError("Invalid team ID or user ID");
    }

    // Check if user is admin of this team (also validates team exists)
    await isTeamAdmin(id, user.id);

    if (req.method === "DELETE") {
      // Cannot remove yourself if you are the only admin
      if (userId === user.id) {
        const adminCount = await prisma.teamMember.count({
          where: {
            teamId: id,
            role: "ADMIN",
          },
        });

        if (adminCount <= 1) {
          throw new ForbiddenError(
            "Cannot remove yourself as you are the only admin"
          );
        }
      }

      // Delete membership
      await prisma.teamMember.delete({
        where: {
          teamId_userId: {
            teamId: id,
            userId,
          },
        },
      });

      return successResponse(res, { message: "Member removed successfully" });
    }

    return errorResponse(res, new BadRequestError("Method not allowed"), 405);
  } catch (error) {
    return errorResponse(res, error);
  }
}
