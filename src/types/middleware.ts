// Types for Next.js middleware and route handlers

export interface AuthenticatedRequest {
  userId: string;
  email: string;
  role: string;
}

export interface RouteContext {
  params: Promise<Record<string, string | string[]>>;
}
