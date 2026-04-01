// Canonical domain types for velocity metrics API responses.
// These types are shared across the application; do not redefine them in lib.

export interface VelocityResponse {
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

export interface VelocityQueryInput {
  teamId?: string;
  range?: "7d" | "30d" | "90d";
  startDate?: string;
  endDate?: string;
}

export interface DateRange {
  start: Date;
  end: Date;
}
