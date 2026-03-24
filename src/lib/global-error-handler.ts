// src/lib/global-error-handler.ts
// ─────────────────────────────────────────────────────────────────────────────
// Global uncaught-exception and unhandled-rejection handlers.
// Import this module once at application startup (e.g. in src/app/layout.tsx)
// to ensure that no error silently crashes the process.
// ─────────────────────────────────────────────────────────────────────────────

import type { Env } from "./env";
import { InternalServerError } from "./errors";

let env: Env | null = null;

try {
  // Lazily load env so this module can be imported early without circular deps.
  const { loadEnv } = require("./env");
  env = loadEnv();
} catch {
  // If env is not yet loaded we will log without it.
}

/**
 * Formats an error object into a structured log payload.
 */
function formatErrorPayload(error: unknown, context: string): Record<string, unknown> {
  return {
    timestamp: new Date().toISOString(),
    context,
    env: env?.NODE_ENV ?? "unknown",
    error: error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
          cause: error.cause,
        }
      : String(error),
  };
}

/**
 * Writes a structured error payload to stderr.
 * Replace this with a proper logging library (e.g. Pino, Winston) in production.
 */
function logError(payload: Record<string, unknown>): void {
  const output = JSON.stringify(payload, null, 2);
  if (env?.NODE_ENV === "production") {
    // In production you may want to send this to an external logging service
    // (e.g. Sentry, Datadog, Logflare) instead of writing to stderr.
    process.stderr.write(output + "\n");
  } else {
    console.error(output);
  }
}

/**
 * Registers global process-level error handlers.
 *
 * - `uncaughtException`: catches synchronous errors that bubble up to the event loop.
 * - `unhandledRejection`: catches rejected Promises with no `.catch()` handler.
 *
 * After invoking these handlers the process exits with a non-zero code so that
 * process managers (PM2, Docker, Vercel) can restart the application.
 */
export function registerGlobalErrorHandlers(): void {
  // ── Uncaught exceptions ──────────────────────────────────────────────
  process.on("uncaughtException", (error: Error) => {
    const payload = formatErrorPayload(error, "uncaughtException");
    logError(payload);

    // Give the logging a moment to flush before exiting.
    setTimeout(() => {
      process.exitCode = 1;
      process.exit(1);
    }, 100);
  });

  // ── Unhandled promise rejections ────────────────────────────────────
  process.on("unhandledRejection", (reason: unknown) => {
    const payload = formatErrorPayload(reason, "unhandledRejection");
    logError(payload);

    setTimeout(() => {
      process.exitCode = 1;
      process.exit(1);
    }, 100);
  });

  // ── Unhandled error in Next.js server components (dev only) ────────
  if (env?.NODE_ENV !== "production") {
    process.on("warning", (warning: Error) => {
      console.warn(
        `[Process Warning] ${warning.name}: ${warning.message}\n` +
          warning.stack
      );
    });
  }
}

/**
 * Convenience helper — call from an API route or server action to log
 * operational errors without crashing the process.
 */
export function logOperationalError(error: unknown, context?: string): void {
  const payload = formatErrorPayload(
    error,
    context ?? "operationalError"
  );
  logError(payload);
}
