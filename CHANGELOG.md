# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2025-01-15

### Added

- Initial project scaffold with Next.js 16 (App Router), TypeScript, and Tailwind CSS v4.
- PostgreSQL database integration via Prisma ORAN with typed client and migration tooling.
- Authentication system with NextAuth.js — email/password and GitHub OAuth providers.
- Role-based access control (RBAC) middleware (`src/lib/rbac.ts`, `src/lib/with-role.ts`).
- Custom error hierarchy (`src/lib/errors.ts`) with `AppError` base class and typed subclasses.
- Zod-based input validation layer (`src/lib/validation.ts`).
- Repository pattern abstraction (`src/lib/repository.ts`) for data-access consistency.
- Pagination utilities (`src/lib/pagination.ts`) for list endpoints.
- Email delivery via Nodemailer with Resend provider support.
- GitHub webhook integration (`src/lib/github.ts`) for repository event processing.
- Velocity / performance-metrics ingestion pipeline (`src/lib/velocity.ts`).
- Team management features — create, update, and list teams with member management.
- Dashboard page (`pages/dashboard.tsx`) with authenticated user overview.
- API routes under `pages/api/` for auth, teams, and velocity data.
- Vitest test suite with coverage reporting (`vitest.config.ts`).
- ESLint 9 configuration with flat config (`eslint.config.mjs`).
- Environment variable validation at startup (`src/lib/env.ts`).
- Global error handling and unhandled-rejection guards.
- CI/CD pipeline configuration for automated testing and deployment.
- Docker and Vercel deployment configurations.
- Documentation: README, CONTRIBUTING, SECURITY, and CHANGELOG.

### Security

- Passwords hashed with bcrypt before storage.
- Session tokens managed via NextAuth.js secure defaults.
- Sensitive environment variables excluded from client bundles.

---

[1.0.0]: https://github.com/your-org/your-repo/compare/v0.1.0...v1.0.0
