import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { User } from '@/types/user';

export async function requireAuth(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<User | null> {
  const session = await getSession({ req });

  if (!session || !session.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
  });

  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return null;
  }

  return user;
}
