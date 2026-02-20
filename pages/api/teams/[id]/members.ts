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
import { EmailSchema } from "@/lib/validation";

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

    if (req.method === "POST") {
      const { email, role } = req.body;

      if (!email || typeof email !== "string") {
        throw new BadRequestError("Email is required");
      }

      // Validate email format
      const emailValidation = EmailSchema.safeParse(email);
      if (!emailValidation.success) {
        throw new BadRequestError("Invalid email format");
      }
      const validatedEmail = emailValidation.data.toLowerCase();

      // Find user by email
      const targetUser = await prisma.user.findUnique({
        where: { email: validatedEmail },
      });

      if (!targetUser) {
        throw new NotFoundError("User not found");
      }

      // Check if already a member
      const existingMember = await prisma.teamMember.findUnique({
        where: {
          teamId_userId: {
            teamId: id,
            userId: targetUser.id,
          },
        },
      });

      if (existingMember) {
        throw new ConflictError("User is already a member of this team");
      }

      // Add member
      const membership = await prisma.teamMember.create({
        data: {
          teamId: id,
          userId: targetUser.id,
          role: role === "ADMIN" ? "ADMIN" : "MEMBER",
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      });

      return successResponse(res, membership, 201);
    }

    return errorResponse(res, new BadRequestError("Method not allowed"), 405);
  } catch (error) {
    return errorResponse(res, error);
  }
}
