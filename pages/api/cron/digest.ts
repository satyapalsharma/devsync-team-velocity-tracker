import type { NextApiRequest, NextApiResponse } from 'next';
import { computeDigest } from '../../src/lib/digest';
import { sendDigestEmail } from '../../src/lib/email';
import { prisma } from '../../src/lib/prisma';
import { DigestFrequency } from '../../src/types/enums';

interface CronRequestBody {
  teamId?: string;
  frequency?: DigestFrequency;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.authorization;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const body = req.body as CronRequestBody;
  const frequency = body.frequency || DigestFrequency.WEEKLY;

  let teamIds: string[];

  if (body.teamId) {
    teamIds = [body.teamId];
  } else {
    const teams = await prisma.team.findMany({
      select: { id: true },
    });
    teamIds = teams.map(t => t.id);
  }

  const results = await Promise.allSettled(
    teamIds.map(async (teamId) => {
      try {
        const digest = await computeDigest(teamId, frequency.toLowerCase());

        const subject =
          digest.isBelowThreshold || digest.isAboveThreshold
            ? `Velocity Alert: ${digest.team.name}`
            : `Weekly Velocity Digest: ${digest.team.name}`;

        await sendDigestEmail(digest, subject);

        return { teamId, success: true, subject };
      } catch (error) {
        console.error(`Failed to send digest for team ${teamId}:`, error);
        return { teamId, success: false, error };
      }
    })
  );

  const succeeded = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
  const failed = results.length - succeeded;

  return res.status(200).json({
    message: 'Digest processing completed',
    total: results.length,
    succeeded,
    failed,
  });
}
