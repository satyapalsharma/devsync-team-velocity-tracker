import { UserRole, TeamMemberStatus } from "@/types/enums";

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  githubId: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  teamMemberships: TeamMembership[];
}

export interface CreateUserInput {
  email: string;
  name?: string;
  avatarUrl?: string;
  githubId: string;
}

export interface UpdateUserInput {
  name?: string;
  avatarUrl?: string;
}

export interface TeamMembership {
  id: string;
  userId: string;
  teamId: string;
  role: UserRole;
  status: TeamMemberStatus;
  joinedAt: Date;
  invitedAt: Date;
  user: User;
  team: TeamSummary;
}

export interface TeamSummary {
  id: string;
  name: string;
  slug: string;
}
