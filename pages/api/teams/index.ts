import { NextApiRequest, NextApiResponse } from "next";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { BadRequestError, ConflictError } from "@/lib/errors";
import { Role } from "@prisma/client";
import slugify from "slugify";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const user = await requireAuth(req);

    if (req.method === "POST") {
      const { name } = req.body;
      let { slug } = req.body;

      if (!name || typeof name !== "string") {
        throw new BadRequestError("Team name is required");
      }

      // Auto-generate slug if not provided or empty
      if (!slug || typeof slug !== "string" || slug.trim() === "") {
        slug = slugify(name, { lower: true, strict: true });
      }

      // Check for duplicate name
      const existingName = await prisma.team.findUnique({
        where: { name },
      });
      if (existingName) {
        throw new ConflictError("Team name already exists");
      }

      // Check for duplicate slug
      const existingSlug = await prisma.team.findUnique({
        where: { slug },
      });
      if (existingSlug) {
        throw new ConflictError("Team slug already exists");
      }

      // Create team with admin membership
      const team = await prisma.team.create({
        data: {
          name,
          slug,
          adminId: user.id,
          members: {
            create: {
              userId: user.id,
              role: "ADMIN",
            },
          },
        },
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

    if (req.method === "GET") {
      const memberships = await prisma.teamMember.findMany({
        where: { userId: user.id },
        include: {
          team: true,
        },
        orderBy: {
          team: {
            createdAt: "desc",
          },
        },
      });

      const teams = memberships.map((m) => ({
        id: m.team.id,
        name: m.team.name,
        slug: m.team.slug,
        createdAt: m.team.createdAt,
        userRole: m.role,
      }));

      return successResponse(res, teams);
    }

    return errorResponse(res, new BadRequestError("Method not allowed"), 405);
  } catch (error) {
    return errorResponse(res, error);
  }
}
