// withRole HOC for getServerSideProps authentication

import { GetServerSidePropsContext } from "next";
import { parseCookies } from "nookies";
import { requireAuth } from "@/lib/auth";
import { AuthenticatedUser } from "@/lib/auth";
import { UnauthorizedError } from "@/lib/errors";
import { UserRole } from "@/types/enums";

export interface WithRoleOptions {
  allowedRoles?: UserRole[];
  redirectTo?: string;
}

/**
 * Wraps getServerSideProps to enforce authentication and optional role-based access.
 *
 * Usage:
 *   export const getServerSideProps = withRole(async (ctx, user) => {
 *     // user is AuthenticatedUser
 *     return { props: {} };
 *   });
 *
 *   // With role restriction:
 *   export const getServerSideProps = withRole(
 *     { allowedRoles: [UserRole.ADMIN, UserRole.OWNER] },
 *     async (ctx, user) => { ... }
 *   );
 */
export function withRole<
  P extends { [key: string]: unknown } = { [key: string]: unknown },
>(
  optionsOrHandler: WithRoleOptions | ((ctx: GetServerSidePropsContext, user: AuthenticatedUser) => Promise<{ props: P }>),
  maybeHandler?: (ctx: GetServerSidePropsContext, user: AuthenticatedUser) => Promise<{ props: P }>
): GetServerSideProps<P> {
  let options: WithRoleOptions = {};
  let handler: (ctx: GetServerSidePropsContext, user: AuthenticatedUser) => Promise<{ props: P }>;

  if (typeof optionsOrHandler === "function") {
    handler = optionsOrHandler;
  } else {
    options = optionsOrHandler;
    handler = maybeHandler as (ctx: GetServerSidePropsContext, user: AuthenticatedUser) => Promise<{ props: P }>;
  }

  return async (ctx: GetServerSidePropsContext) => {
    try {
      // Extract session from cookies
      const cookies = parseCookies(ctx);
      const sessionCookie = cookies["session"];

      if (!sessionCookie) {
        return {
          redirect: {
            destination: "/login",
            permanent: false,
          },
        };
      }

      // Authenticate user
      const user = await requireAuth(
        ctx.req as unknown as import("next/server").NextRequest,
        sessionCookie
      );

      // Check role if restricted
      if (options.allowedRoles && options.allowedRoles.length > 0) {
        const userRole = user.role as UserRole;
        if (!options.allowedRoles.includes(userRole)) {
          return {
            redirect: {
              destination: "/",
              permanent: false,
            },
          };
        }
      }

      // Call the handler
      const result = await handler(ctx, user);
      return result;
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return {
          redirect: {
            destination: "/login",
            permanent: false,
          },
        };
      }

      // For other errors, return empty props (or could be enhanced)
      console.error("withRole error:", error);
      return {
        props: {} as P,
      };
    }
  };
}
