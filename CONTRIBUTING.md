# Contributing

Thank you for your interest in contributing to this project! This document outlines the process for contributing.

---

## Development Setup

1. **Fork and clone** the repository.
2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```
3. **Copy the example environment file** and fill in required values:
   ```bash
   cp .env.example .env
   ```
4. **Set up the database:**
   ```bash
   npm run db:migrate
   npm run db:seed   # optional – seeds initial data
   ```
5. **Start the development server:**
   ```bash
   npm run dev
   ```

---

## Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

All new features and bug fixes **must** include passing tests.

---

## Code Style

- **Language:** TypeScript (strict mode).
- **Formatter:** ESLint + Prettier conventions enforced via `npm run lint`.
- **Indentation:** 2 spaces; UTF-8 encoding; LF line endings (see `.editorconfig`).
- **Commits:** Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- **Imports:** Use absolute imports via the configured path alias (`@/`).
- **Error handling:** Throw `AppError` subclasses from `src/lib/errors.ts` rather than raw `Error` instances.
- **Validation:** Validate all external input with `zod` schemas defined in `src/lib/validation.ts`.

---

## Pull Request Guidelines

1. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. **Make your changes** — keep commits small and focused.
3. **Run the linter and tests** before pushing:
   ```bash
   npm run lint
   npm test
   ```
4. **Open a Pull Request** against `main` using the provided PR template.
5. **Fill in the PR template completely** — description, type of change, and checklist.
6. **Ensure CI passes** — all checks (lint, test, build) must be green.
7. **Request a review** from at least one maintainer.

---

## Questions?

Open an issue or reach out to the maintainers. Happy coding!
