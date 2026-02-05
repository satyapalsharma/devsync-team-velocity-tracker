// Velocity metrics API route

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { calculateTeamVelocity, calculateAllTeamsVelocity } from "@/lib/velocity";
import { VelocityQueryInput } from "@/lib/types/velocity";
import { BadRequestError, ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { ApiResponse } from "@/types/api";
import { VelocityResponse } from "@/lib/types/velocity";

/**
 * GET /api/velocity
 *
 * Query params:
 *   - teamId: string (optional; if omitted, returns summary for all user's teams)
 *   - range: '7d' | '30d' | '90d'
 *   - startDate: YYYY-MM-DD
 *   - endDate: YYYY-MM-DD
 *
 * If both range and explicit dates are provided, explicit dates take precedence.
 */
export async function GET(request: NextRequest) {
  try {
    // 1. Authenticate user
    const user = await requireAuth(request);

    // 2. Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const query: VelocityQueryInput = {
      teamId: searchParams.get("teamId") || undefined,
      range: searchParams.get("range") as VelocityQueryInput["range"] | undefined,
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
    };

    // Validate range if provided
    if (query.range && !["7d", "30d", "90d"].includes(query.range)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid range. Use '7d', '30d', or '90d'.",
          },
        } as ApiResponse<never>,
        { status: 400 }
      );
    }

    // 3. Parse date range
    const { parseDateRange } = await import("@/lib/velocity");
    let start: Date;
    let end: Date;

    try {
      const range = parseDateRange(query.range, query.startDate, query.endDate);
      start = range.start;
      end = range.end;
    } catch (error) {
      if (error instanceof BadRequestError) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "VALIDATION_ERROR",
              message: error.message,
            },
          } as ApiResponse<never>,
          { status: 400 }
        );
      }
      throw error;
    }

    // 4. If teamId is provided, verify membership and return single team result
    if (query.teamId) {
      const membership = await prisma.teamMembership.findFirst({
        where: {
          userId: user.id,
          teamId: query.teamId,
          status: "ACTIVE",
        },
      });

      if (!membership) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "FORBIDDEN",
              message: "You are not a member of this team.",
            },
          } as ApiResponse<never>,
          { status: 403 }
        );
      }

      const result = await calculateTeamVelocity(query.teamId, start, end);

      return NextResponse.json(
        {
          success: true,
          data: result,
        } as ApiResponse<VelocityResponse>,
        { status: 200 }
      );
    }

    // 5. No teamId provided — return summary for all teams the user belongs to
    const results = await calculateAllTeamsVelocity(user.id, start, end);

    return NextResponse.json(
      {
        success: true,
        data: results,
      } as ApiResponse<VelocityResponse[]>,
      { status: 200 }
    );
  } catch (error) {
    console.error("Velocity API error:", error);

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

    if (error instanceof BadRequestError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: error.message,
          },
        } as ApiResponse<never>,
        { status: 400 }
      );
    }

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
