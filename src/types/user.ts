import { UserRole, TeamMemberStatus } from '@/types/enums';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  githubId: number | null;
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
  githubId?: number;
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
  user: User;
  team: TeamSummary;
}

export interface TeamSummary {
  id: string;
  name: string;
  slug: string;
}
