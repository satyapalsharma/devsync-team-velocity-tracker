import { NextApiRequest, NextApiResponse } from "next";
import { requireAuth } from "@/lib/auth";
import { isTeamAdmin } from "@/lib/teams";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/lib/errors";
import { Role } from "@prisma/client";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const user = await requireAuth(req);
    const { id } = req.query;

    if (!id || typeof id !== "string") {
      throw new BadRequestError("Invalid team ID");
    }

    // Check if user is admin of this team (also validates team exists)
    await isTeamAdmin(id, user.id);

    if (req.method === "PATCH") {
      const { name, slug } = req.body;

      if (name === undefined && slug === undefined) {
        throw new BadRequestError("At least one field (name or slug) is required");
      }

      // Check for duplicate name if provided
      if (name !== undefined) {
        const existingName = await prisma.team.findFirst({
          where: {
            name,
            id: { not: id },
          },
        });
        if (existingName) {
          throw new ConflictError("Team name already exists");
        }
      }

      // Check for duplicate slug if provided
      if (slug !== undefined) {
        const existingSlug = await prisma.team.findFirst({
          where: {
            slug,
            id: { not: id },
          },
        });
        if (existingSlug) {
          throw new ConflictError("Team slug already exists");
        }
      }

      const updateData: { name?: string; slug?: string } = {};
      if (name !== undefined) updateData.name = name;
      if (slug !== undefined) updateData.slug = slug;

      const team = await prisma.team.update({
        where: { id },
        data: updateData,
        include: {
          members: {
            where: { userId: user.id },
          },
        },
      });

      return successResponse(res, {
        id: team.id,
        name: team.name,
        slug: team.slug,
        createdAt: team.createdAt,
        userRole: team.members[0]?.role || "MEMBER",
      });
    }

    if (req.method === "DELETE") {
      // TeamMembers will be deleted via cascade
      await prisma.team.delete({
        where: { id },
      });

      return successResponse(res, { message: "Team deleted successfully" });
    }

    return errorResponse(res, new BadRequestError("Method not allowed"), 405);
  } catch (error) {
    return errorResponse(res, error);
  }
}
