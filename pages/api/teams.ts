// Teams API route

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApiResponse } from "@/types/api";
import { UnauthorizedError } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    const memberships = await prisma.teamMembership.findMany({
      where: {
        userId: user.id,
        status: "ACTIVE",
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            avatarUrl: true,
          },
        },
      },
    });

    const teams = memberships.map((m) => m.team);

    return NextResponse.json(
      {
        success: true,
        data: teams,
      } as ApiResponse<typeof teams>,
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: error.message,
          },
        } as ApiResponse<never>,
        { status: 401 }
      );
    }

    console.error("Teams API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "An unexpected error occurred.",
        },
      } as ApiResponse<never>,
      { status: 500 }
    );
  }
}
