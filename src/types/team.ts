import { InvitationStatus } from "@/types/enums";

export interface Team {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamWithMembers extends Team {
  members: TeamMembership[];
}

export interface CreateTeamInput {
  name: string;
  description?: string;
}

export interface UpdateTeamInput {
  name?: string;
  description?: string;
}

export interface TeamInvitation {
  id: string;
  teamId: string;
  email: string | null;
  token: string;
  status: InvitationStatus;
  expiresAt: Date;
  createdAt: Date;
}

export interface CreateInvitationInput {
  teamId: string;
  email?: string;
  expiresInHours?: number;
}
