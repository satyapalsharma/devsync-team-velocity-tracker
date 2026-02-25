import { AuthenticatedRequest } from "@/types/middleware";
import { UnauthorizedError } from "@/lib/errors";
import { UserRole } from "@/types/enums";
import type { NextApiRequest } from "next";

export interface SessionUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
}

export async function requireAuth(req: NextApiRequest): Promise<SessionUser> {
  const user = (req as AuthenticatedRequest).user;
  if (!user) {
    throw new UnauthorizedError("Authentication required");
  }
  return user;
}
