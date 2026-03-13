export interface CommitRecord {
  id: string;
  message: string;
  authorId: string;
  repositoryId: string;
  createdAt: Date;
}

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  ownerId: string;
  createdAt: Date;
}

export interface VelocityMetric {
  id: string;
  userId: string;
  teamId: string;
  repositoryId: string;
  commits: number;
  pullRequests: number;
  issues: number;
  velocityScore: number;
  period: string;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface VelocitySummary {
  totalCommits: number;
  totalPullRequests: number;
  totalIssues: number;
  totalVelocityScore: number;
  period: string;
}

export interface RepositoryVelocity {
  repository: Repository;
  commits: number;
  pullRequests: number;
  issues: number;
  velocityScore: number;
}

export interface VelocityQueryParams {
  teamId: string;
  startDate: Date;
  endDate: Date;
  period?: 'day' | 'week' | 'sprint' | 'month';
}

export interface GitHubCommitEvent {
  id: string;
  message: string;
  authorName: string;
  authorEmail: string;
  repositoryId: string;
  createdAt: Date;
}

export interface ActivityDay {
  date: string;
  commits: number;
  pullRequests: number;
  issues: number;
}

export interface UserVelocityMetric {
  userId: string;
  name: string;
  email: string;
  commits: number;
  pullRequests: number;
  issues: number;
  velocityScore: number;
  activityByDay?: ActivityDay[];
}

export interface UserVelocityResponse {
  users: UserVelocityMetric[];
}
