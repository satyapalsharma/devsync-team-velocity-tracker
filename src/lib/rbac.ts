// RBAC (Role-Based Access Control) utilities

import { GetServerSideProps, GetServerSidePropsContext } from "next";
import { getSession } from "next-auth";
import { useSession } from "next-auth/react";
import { UserRole } from "@/types/enums";
import { User } from "@/types/user";
import { ForbiddenError } from "@/lib/errors";

export type Role = "ADMIN" | "MEMBER";

/**
 * Wraps getServerSideProps to enforce role-based access control.
 * Redirects unauthenticated users to /login.
 * Redirects users without the required role to /dashboard.
 * For API context (paths starting with /api/), throws ForbiddenError.
 */
export function withRole(
  role: Role | Role[],
  handler?: GetServerSideProps
): GetServerSideProps {
  return async (context: GetServerSidePropsContext) => {
    const session = await getSession(context);

    if (!session?.user) {
      return {
        redirect: {
          destination: "/login",
          permanent: false,
        },
      };
    }

    const userRole = (session.user as any).role as UserRole;
    const allowedRoles = Array.isArray(role) ? role : [role];

    if (!allowedRoles.includes(userRole as Role)) {
      // Check if this is an API context
      const pathname = context.resolvedUrl || context.req.url || "";
      if (pathname.startsWith("/api/")) {
        // In API context, we can't redirect from getServerSideProps
        // Throw an error that can be caught by the API handler
        throw new ForbiddenError(
          "You do not have permission to access this resource"
        );
      }

      return {
        redirect: {
          destination: "/dashboard",
          permanent: false,
        },
      };
    }

    if (handler) {
      return handler(context);
    }

    return { props: {} };
  };
}

/**
 * Client-side hook to require a specific role.
 * Returns the user, loading state, and whether the user has the required role.
 */
export function useRequireRole(role?: Role | Role[]): {
  user: User | null;
  loading: boolean;
  allowed: boolean;
} {
  const { data: session, status } = useSession();

  const user = (session?.user as User | undefined) || null;
  const loading = status === "loading";

  if (!user) {
    return { user: null, loading, allowed: false };
  }

  if (!role) {
    return { user, loading, allowed: true };
  }

  const allowedRoles = Array.isArray(role) ? role : [role];
  const userRole = (user as any).role as Role;
  const allowed = allowedRoles.includes(userRole);

  return { user, loading, allowed };
}
