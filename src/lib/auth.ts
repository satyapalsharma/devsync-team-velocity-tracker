import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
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
  const session = await getServerSession(req, authOptions);
  if (!session?.user) {
    throw new UnauthorizedError("Authentication required");
  }
  return session.user as unknown as SessionUser;
}
