// withRole HOC for getServerSideProps authentication
import { GetServerSideProps, GetServerSidePropsContext } from 'next';
import { getSession } from 'next-auth';
import { SessionUser } from '@/lib/auth';
import { UserRole } from '@/types/enums';

export interface WithRoleOptions {
  allowedRoles?: UserRole[];
  redirectTo?: string;
}

export function withRole<
  P extends { [key: string]: unknown } = { [key: string]: unknown },
>(
  optionsOrHandler: WithRoleOptions | ((ctx: GetServerSidePropsContext, user: SessionUser) => Promise<{ props: P }>),
  maybeHandler?: (ctx: GetServerSidePropsContext, user: SessionUser) => Promise<{ props: P }>
): GetServerSideProps<P> {
  let options: WithRoleOptions = {};
  let handler: (ctx: GetServerSidePropsContext, user: SessionUser) => Promise<{ props: P }>;

  if (typeof optionsOrHandler === 'function') {
    handler = optionsOrHandler;
  } else {
    options = optionsOrHandler;
    handler = maybeHandler as (ctx: GetServerSidePropsContext, user: SessionUser) => Promise<{ props: P }>;
  }

  return async (ctx: GetServerSidePropsContext) => {
    const session = await getSession(ctx);

    if (!session?.user) {
      return {
        redirect: {
          destination: '/login',
          permanent: false,
        },
      };
    }

    const user: SessionUser = {
      id: (session.user as any).id as string,
      email: session.user.email as string,
      name: session.user.name ?? undefined,
      role: (session.user as any).role as UserRole,
    };

    if (options.allowedRoles && options.allowedRoles.length > 0) {
      if (!options.allowedRoles.includes(user.role)) {
        return {
          redirect: {
            destination: options.redirectTo || '/',
            permanent: false,
          },
        };
      }
    }

    return handler(ctx, user);
  };
}
