// Public-facing velocity data types for the dashboard UI

/**
 * Shape of the data returned by /api/velocity and consumed by the dashboard.
 */
export interface VelocityData {
  teamId: string;
  range: {
    start: string;
    end: string;
  };
  totalCommits: number;
  activeDays: number;
  commitsPerDay: number;
  byDay: Array<{
    date: string;
    commits: number;
  }>;
  users: Array<{
    userId: string;
    name: string;
    commits: number;
  }>;
}

/**
 * Shape of a team entry returned by /api/teams.
 */
export interface TeamOption {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  avatarUrl: string | null;
}
