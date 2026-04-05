// Types for Next.js middleware and route handlers
import { UserRole } from '@/types/enums';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
}

export interface AuthenticatedRequest {
  user: AuthenticatedUser;
}

export interface RouteContext {
  params: Promise<Record<string, string | string[]>>;
}
