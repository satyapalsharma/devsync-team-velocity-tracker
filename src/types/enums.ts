// Shared enums used across the application

export enum UserRole {
  OWNER = "OWNER",
  ADMIN = "ADMIN",
  MEMBER = "MEMBER",
  VIEWER = "VIEWER",
}

export enum TeamMemberStatus {
  ACTIVE = "ACTIVE",
  PENDING = "PENDING",
  INACTIVE = "INACTIVE",
}

export enum InvitationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
  EXPIRED = "EXPIRED",
}

export enum DigestFrequency {
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
  BIWEEKLY = "BIWEEKLY",
  MONTHLY = "MONTHLY",
  NONE = "NONE",
}

export enum VelocityPeriod {
  DAY = "DAY",
  WEEK = "WEEK",
  SPRINT = "SPRINT",
  MONTH = "MONTH",
}

export enum GitHubEventType {
  PUSH = "PushEvent",
  PULL_REQUEST = "PullRequestEvent",
  ISSUE = "IssuesEvent",
  COMMIT_COMMENT = "CommitCommentEvent",
  PULL_REQUEST_REVIEW = "PullRequestReviewCommentEvent",
}

export enum OAuthProvider {
  GITHUB = "GITHUB",
  GOOGLE = "GOOGLE",
}

export enum NotificationType {
  DIGEST = "DIGEST",
  ALERT = "ALERT",
  MENTION = "MENTION",
}
