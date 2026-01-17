import { UserRole, OAuthProvider, TeamMemberStatus } from "@/types/enums";

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  provider: OAuthProvider;
  providerId: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  teams: TeamMembership[];
}

export interface CreateUserInput {
  email: string;
  name?: string;
  avatarUrl?: string;
  provider: OAuthProvider;
  providerId: string;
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
