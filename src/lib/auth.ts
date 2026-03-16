// Authentication utilities for API route handlers

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { UnauthorizedError } from "@/lib/errors";
import { User } from "@/types/user";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

/**
 * Extracts and validates the authenticated user from request cookies.
 *
 * Expected cookie format: `session=<userId>`
 * In production, replace with proper session validation (e.g., JWT, next-auth).
 */
export async function requireAuth(request: NextRequest): Promise<AuthenticatedUser> {
  const sessionCookie = request.cookies.get("session");

  if (!sessionCookie?.value) {
    throw new UnauthorizedError("Missing authentication token");
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionCookie.value },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  if (!user) {
    throw new UnauthorizedError("Invalid authentication token");
  }

  return user;
}
