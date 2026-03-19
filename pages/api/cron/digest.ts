import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/src/lib/prisma";
import { computeDigest } from "@/lib/digest";
import { sendDigestEmail } from "@/lib/email";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "1mb",
    },
  },
};

type ApiError = { message: string };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" } as ApiError);
  }

  const authHeader = req.headers.authorization;
  const expectedToken = process.env.CRON_SECRET;

  if (!expectedToken) {
    console.error("CRON_SECRET is not configured in environment variables");
    return res
      .status(500)
      .json({ message: "Server misconfiguration: CRON_SECRET missing" } as ApiError);
  }

  if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({ message: "Unauthorized" } as ApiError);
  }

  const now = new Date();
  const weekStart = getMonday(now);

  let processedTeams = 0;
  let sentEmails = 0;
  let skipped = 0;

  try {
    const teams = await prisma.team.findMany({
      include: {
        members: {
          where: { status: "ACTIVE" },
          include: {
            user: {
              select: {
                email: true,
                name: true,
              },
            },
          },
        },
      },
    });

    for (const team of teams) {
      try {
        const digest = await computeDigest(team.id, weekStart, now);

        if (digest.totalCommits === 0) {
          skipped += 1;
          continue;
        }

        const activeMembers = team.members.filter(
          (m) => m.user && m.user.email
        );

        if (activeMembers.length === 0) {
          skipped += 1;
          continue;
        }

        for (const member of activeMembers) {
          try {
            await sendDigestEmail({
              to: member.user!.email!,
              teamName: team.name,
              data: digest,
            });
            sentEmails += 1;
          } catch (emailError) {
            console.error(
              `Failed to send digest email to ${member.user!.email} for team ${team.id}:`,
              emailError
            );
          }
        }

        processedTeams += 1;
      } catch (teamError) {
        console.error(`Failed to process team ${team.id}:`, teamError);
      }
    }

    return res.status(200).json({
      processedTeams,
      sentEmails,
      skipped,
    });
  } catch (error) {
    console.error("Cron digest job failed:", error);
    return res.status(500).json({ message: "Internal server error" } as ApiError);
  }
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}
