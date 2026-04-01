import { DigestFrequency, NotificationType } from "@/types/enums";

export interface DigestEmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface DigestContent {
  teamName: string;
  period: string;
  periodStart: Date;
  periodEnd: Date;
  totalCommits: number;
  totalAuthors: number;
  topContributors: Array<{
    name: string;
    email: string;
    commits: number;
    additions: number;
    deletions: number;
  }>;
  repositories: Array<{
    name: string;
    commits: number;
    additions: number;
    deletions: number;
  }>;
  unsubscribeUrl: string;
}

export interface EmailPreferences {
  userId: string;
  teamId: string;
  frequency: DigestFrequency;
  lastSentAt: Date | null;
}

export interface NotificationPayload {
  type: NotificationType;
  userId: string | null;
  teamId: string | null;
  payload: Record<string, unknown>;
}
