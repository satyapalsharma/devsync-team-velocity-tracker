import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { computeDigest } from '../../src/lib/digest';
import { sendDigestEmail } from '../../src/lib/email';
import { prisma } from '../../src/lib/prisma';
import { hasRole } from '../../src/lib/auth-utils';
import { UserRole } from '../../src/types/enums';
import { DigestFrequency } from '../../src/types/enums';

interface AlertBody {
  teamId: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getSession({ req });
  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!user || !hasRole(user.role as UserRole, [UserRole.ADMIN, UserRole.OWNER])) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const body = req.body as AlertBody;
  const { teamId } = body;

  if (!teamId) {
    return res.status(400).json({ error: 'teamId is required' });
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { id: true, name: true },
  });

  if (!team) {
    return res.status(404).json({ error: 'Team not found' });
  }

  try {
    const digest = await computeDigest(teamId, DigestFrequency.WEEKLY.toLowerCase());

    const subject =
      digest.isBelowThreshold || digest.isAboveThreshold
        ? `Velocity Alert: ${digest.team.name}`
        : `Weekly Velocity Digest: ${digest.team.name}`;

    const members = await prisma.teamMembership.findMany({
      where: { teamId, status: 'ACTIVE' },
      include: { user: { select: { email: true, name: true } } },
    });

    const emailPromises = members.map(member =>
      sendDigestEmail(member.user.email, subject, digest).catch(error => {
        console.error(`Failed to send alert to ${member.user.email}:`, error);
        return null;
      })
    );

    await Promise.allSettled(emailPromises);

    return res.status(200).json({
      success: true,
      message: `Alert sent to ${members.length} member${members.length !== 1 ? 's' : ''}`,
      subject,
      hasBreach: digest.isBelowThreshold || digest.isAboveThreshold,
    });
  } catch (error) {
    console.error('Failed to send alert:', error);
    return res.status(500).json({ error: 'Failed to send alert' });
  }
}
