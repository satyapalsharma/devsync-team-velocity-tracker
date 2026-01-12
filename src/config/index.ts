// Application configuration

import { loadEnv } from "@/lib/env";
import { DigestFrequency } from "@/types/enums";

const env = loadEnv();

export const config = {
  env: env.NODE_ENV,
  isDevelopment: env.NODE_ENV === "development",
  isProduction: env.NODE_ENV === "production",
  isTest: env.NODE_ENV === "test",
  appUrl: env.APP_URL,
  publicAppUrl: env.NEXT_PUBLIC_APP_URL,
  github: {
    clientId: env.GITHUB_CLIENT_ID,
    clientSecret: env.GITHUB_CLIENT_SECRET,
    webhookSecret: env.GITHUB_WEBHOOK_SECRET,
  },
  email: {
    resendApiKey: env.RESEND_API_KEY,
    from: env.EMAIL_FROM,
  },
  defaultDigestFrequency: DigestFrequency.WEEKLY,
  pagination: {
    defaultLimit: 20,
    maxLimit: 100,
  },
} as const;

export type Config = typeof config;
