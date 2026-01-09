import { VelocityPeriod, GitHubEventType } from "@/types/enums";

export interface CommitRecord {
  id: string;
  sha: string;
  message: string;
  authorName: string;
  authorEmail: string;
  authorAvatarUrl: string | null;
  additions: number;
  deletions: number;
  changedFiles: number;
  committedAt: Date;
  repositoryId: string;
  authorId: string | null;
}

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  private: boolean;
  language: string | null;
  stargazersCount: number;
  teamId: string;
  githubRepoId: number;
  syncedAt: Date;
}

export interface VelocityMetric {
  id: string;
  teamId: string;
  repositoryId: string | null;
  period: VelocityPeriod;
  periodStart: Date;
  periodEnd: Date;
  commitCount: number;
  authorCount: number;
  totalAdditions: number;
  totalDeletions: number;
  totalChangedFiles: number;
  linesOfCode: number;
  calculatedAt: Date;
}

export interface VelocitySummary {
  teamId: string;
  period: VelocityPeriod;
  periodStart: Date;
  periodEnd: Date;
  totalCommits: number;
  totalAuthors: number;
  totalAdditions: number;
  totalDeletions: number;
  totalChangedFiles: number;
  linesOfCode: number;
  repositories: RepositoryVelocity[];
}

export interface RepositoryVelocity {
  repositoryId: string;
  repositoryName: string;
  commitCount: number;
  additions: number;
  deletions: number;
  changedFiles: number;
}

export interface VelocityQueryParams {
  teamId: string;
  period: VelocityPeriod;
  startDate?: Date;
  endDate?: Date;
  repositoryId?: string;
}

export interface GitHubCommitEvent {
  id: string;
  type: GitHubEventType.PUSH;
  createdAt: Date;
  payload: {
    push_id: number;
    size: number;
    distinct_size: number;
    ref: string;
    head: string;
    before: string;
    commits: Array<{
      sha: string;
      message: string;
      author: {
        name: string;
        email: string;
      };
      url: string;
      distinct: boolean;
    }>;
  };
  repo: {
    id: number;
    name: string;
    full_name: string;
    private: boolean;
    html_url: string;
  };
}
