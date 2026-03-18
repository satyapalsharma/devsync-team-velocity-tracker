import { prisma } from "@/lib/prisma";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import { Role } from "@prisma/client";

export async function isTeamAdmin(teamId: string, userId: string): Promise<boolean> {
  // First check if team exists
  const team = await prisma.team.findUnique({
    where: { id: teamId },
  });

  if (!team) {
    throw new NotFoundError("Team not found");
  }

  const membership = await prisma.teamMember.findFirst({
    where: {
      teamId,
      userId,
      role: "ADMIN",
    },
  });

  return !!membership;
}

export async function getTeamWithMembershipCheck(
  teamId: string,
  userId: string
) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: {
      members: {
        where: { userId },
      },
    },
  });

  if (!team) {
    throw new NotFoundError("Team not found");
  }

  const membership = team.members[0];
  if (!membership) {
    throw new ForbiddenError("You are not a member of this team");
  }

  return { team, membership };
}
