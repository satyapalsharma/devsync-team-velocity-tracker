// Application-wide constants

export const APP_NAME = "DevSync";
export const APP_DESCRIPTION = "Team Velocity Tracker";

export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const VELOCITY = {
  COMMIT_WEIGHT: 1,
  ADDITION_WEIGHT: 1,
  DELETION_WEIGHT: 1,
  FILE_WEIGHT: 0.5,
} as const;

export const GITHUB = {
  API_BASE_URL: "https://api.github.com",
  WEBHOOK_EVENTS: [
    "push",
    "pull_request",
    "issues",
    "commit_comment",
    "pull_request_review_comment",
  ],
} as const;

export const EMAIL = {
  SUBJECT_PREFIX: "[DevSync]",
  FROM_DEFAULT: "DevSync <noreply@devsync.app>",
} as const;
