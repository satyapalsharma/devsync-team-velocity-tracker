// NextAuth configuration and authentication utilities

import { NextAuthOptions, getSession } from "next-auth";
import { NextApiRequest, NextApiResponse } from "next";
import { NextRequest } from "next/server";
import { User, UserRole } from "@/types/user";
import { prisma } from "@/lib/prisma";
import { UnauthorizedError, ForbiddenError } from "@/lib/errors";

export const authOptions: NextAuthOptions = {
  providers: [
    {
      id: "credentials",
      name: "Credentials",
      type: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        // In a real application, verify the password hash here
        // For now, we return the user if the email exists and has a password
        // This is a placeholder for actual password verification
        const isValidPassword = true; // Replace with bcrypt.compare

        if (!isValidPassword) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.avatarUrl,
          role: user.role,
        };
      },
    },
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
};

/**
 * Get the current user from a Pages Router API request
 */
export async function getCurrentUser(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<User | null> {
  const session = await getSession({ req });

  if (!session?.user) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: (session.user as any).id },
    select: {
      id: true,
      email: true,
      name: true,
      avatarUrl: true,
      provider: true,
      providerId: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
}

/**
 * Get the current user from an App Router request
 */
export async function getCurrentUserFromRequest(
  request: NextRequest
): Promise<User | null> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: (session.user as any).id },
    select: {
      id: true,
      email: true,
      name: true,
      avatarUrl: true,
      provider: true,
      providerId: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
}

/**
 * Require authentication for a Pages Router API route
 * Throws UnauthorizedError if no session
 */
export async function requireAuth(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<User> {
  const user = await getCurrentUser(req, res);

  if (!user) {
    throw new UnauthorizedError("You must be signed in to access this resource");
  }

  return user;
}

/**
 * Require authentication for an App Router API route
 */
export async function requireAuthFromRequest(request: NextRequest): Promise<User> {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    throw new UnauthorizedError("You must be signed in to access this resource");
  }

  return user;
}

/**
 * Require a specific role for a Pages Router API route
 * Throws UnauthorizedError if no session, ForbiddenError if role mismatch
 */
export async function requireRole(
  req: NextApiRequest,
  res: NextApiResponse,
  allowedRoles: UserRole | UserRole[]
): Promise<User> {
  const user = await requireAuth(req, res);
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  if (!roles.includes(user.role)) {
    throw new ForbiddenError(
      "You do not have permission to access this resource"
    );
  }

  return user;
}

/**
 * Require a specific role for an App Router API route
 */
export async function requireRoleFromRequest(
  request: NextRequest,
  allowedRoles: UserRole | UserRole[]
): Promise<User> {
  const user = await requireAuthFromRequest(request);
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  if (!roles.includes(user.role)) {
    throw new ForbiddenError(
      "You do not have permission to access this resource"
    );
  }

  return user;
}
