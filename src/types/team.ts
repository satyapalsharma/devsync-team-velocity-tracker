import { UserRole, TeamMemberStatus, InvitationStatus, DigestFrequency } from "@/types/enums";

export interface Team {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  avatarUrl: string | null;
  ownerId: string;
  digestFrequency: DigestFrequency;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamWithMembers extends Team {
  members: TeamMembership[];
}

export interface CreateTeamInput {
  name: string;
  description?: string;
  avatarUrl?: string;
  digestFrequency?: DigestFrequency;
}

export interface UpdateTeamInput {
  name?: string;
  description?: string;
  avatarUrl?: string;
  digestFrequency?: DigestFrequency;
}

export interface TeamInvitation {
  id: string;
  teamId: string;
  email: string;
  role: UserRole;
  status: InvitationStatus;
  invitedBy: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface CreateInvitationInput {
  teamId: string;
  email: string;
  role: UserRole;
  invitedBy: string;
  expiresInHours?: number;
}
