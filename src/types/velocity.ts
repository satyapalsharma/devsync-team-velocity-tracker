export interface CommitRecord {
  id: string;
  sha: string;
  message: string;
  authorName: string;
  authorEmail: string;
  authorDate: Date;
  additions: number;
  deletions: number;
  repositoryId: string;
  userId: string;
  createdAt: Date;
}

export interface Repository {
  id: string;
  githubId?: number;
  name: string;
  fullName: string;
  owner: string;
  private: boolean;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VelocityMetric {
  userId: string;
  totalCommits: number;
  totalPullRequests: number;
  totalIssues: number;
  velocityScore: number;
  activityByDay?: Array<{ date: string; value: number }>;
}

export interface VelocitySummary {
  teamId: string;
  startDate: Date;
  endDate: Date;
  totalCommits: number;
  totalPullRequests: number;
  totalIssues: number;
  velocityScore: number;
}

export interface RepositoryVelocity {
  repositoryId: string;
  repositoryName: string;
  commits: number;
  pullRequests: number;
  issues: number;
  velocityScore: number;
}

export interface VelocityQueryParams {
  teamId: string;
  startDate: Date;
  endDate: Date;
  userId?: string;
}

export interface GitHubCommitEvent {
  id: string;
  sha: string;
  message: string;
  authorName: string;
  authorEmail: string;
  authorDate: Date;
  repositoryId: string;
  userId: string;
}
