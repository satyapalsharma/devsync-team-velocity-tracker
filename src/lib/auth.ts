import { AuthenticatedRequest, AuthenticatedUser } from '@/types/middleware';
import { UnauthorizedError } from '@/lib/errors';
import type { NextApiRequest } from 'next';

export type SessionUser = AuthenticatedUser;

export async function requireAuth(req: NextApiRequest): Promise<SessionUser> {
  const user = (req as AuthenticatedRequest).user;
  if (!user) {
    throw new UnauthorizedError('Authentication required');
  }
  return user;
}
