import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const COMMIT_MESSAGES = [
  "Fix login validation bug",
  "Add user profile page",
  "Update dependencies",
  "Refactor authentication middleware",
  "Add unit tests for API endpoints",
  "Fix memory leak in worker",
  "Implement password reset flow",
  "Update README with setup instructions",
  "Add dark mode support",
  "Fix pagination edge case",
  "Optimize database queries",
  "Add rate limiting to API",
  "Fix timezone handling in reports",
  "Implement search functionality",
  "Add email notifications",
  "Fix CORS configuration",
  "Update CI/CD pipeline",
  "Add integration tests",
  "Refactor error handling",
  "Fix race condition in cache",
  "Add logging middleware",
  "Implement file upload",
  "Fix SQL injection vulnerability",
  "Add health check endpoint",
  "Update Docker configuration",
  "Fix broken links in docs",
  "Add input validation",
  "Implement caching layer",
  "Fix responsive layout issues",
  "Add analytics tracking",
];

async function main() {
  // Clear existing data in order (idempotent)
  await prisma.commitRecord.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.repository.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin1@example.com",
        passwordHash: hashedPassword,
        name: "Admin One",
        role: "ADMIN",
      },
    }),
    prisma.user.create({
      data: {
        email: "alice@example.com",
        passwordHash: hashedPassword,
        name: "Alice",
        role: "MEMBER",
      },
    }),
    prisma.user.create({
      data: {
        email: "bob@example.com",
        passwordHash: hashedPassword,
        name: "Bob",
        role: "MEMBER",
      },
    }),
    prisma.user.create({
      data: {
        email: "admin2@example.com",
        passwordHash: hashedPassword,
        name: "Admin Two",
        role: "ADMIN",
      },
    }),
    prisma.user.create({
      data: {
        email: "charlie@example.com",
        passwordHash: hashedPassword,
        name: "Charlie",
        role: "MEMBER",
      },
    }),
    prisma.user.create({
      data: {
        email: "diana@example.com",
        passwordHash: hashedPassword,
        name: "Diana",
        role: "MEMBER",
      },
    }),
    prisma.user.create({
      data: {
        email: "admin3@example.com",
        passwordHash: hashedPassword,
        name: "Admin Three",
        role: "ADMIN",
      },
    }),
    prisma.user.create({
      data: {
        email: "eve@example.com",
        passwordHash: hashedPassword,
        name: "Eve",
        role: "MEMBER",
      },
    }),
  ]);

  const [admin1, alice, bob, admin2, charlie, diana, admin3, eve] = users;

  // Create teams with members
  const teams = await Promise.all([
    prisma.team.create({
      data: {
        name: "Team Alpha",
        slug: "team-alpha",
        adminId: admin1.id,
        members: {
          create: [
            { userId: admin1.id, role: "ADMIN" },
            { userId: alice.id, role: "MEMBER" },
            { userId: bob.id, role: "MEMBER" },
          ],
        },
      },
      include: { members: true },
    }),
    prisma.team.create({
      data: {
        name: "Team Beta",
        slug: "team-beta",
        adminId: admin2.id,
        members: {
          create: [
            { userId: admin2.id, role: "ADMIN" },
            { userId: charlie.id, role: "MEMBER" },
            { userId: diana.id, role: "MEMBER" },
          ],
        },
      },
      include: { members: true },
    }),
    prisma.team.create({
      data: {
        name: "Team Gamma",
        slug: "team-gamma",
        adminId: admin3.id,
        members: {
          create: [
            { userId: admin3.id, role: "ADMIN" },
            { userId: eve.id, role: "MEMBER" },
          ],
        },
      },
      include: { members: true },
    }),
  ]);

  const [teamAlpha, teamBeta, teamGamma] = teams;

  // Create repositories for each team
  const repositories = await Promise.all([
    prisma.repository.create({
      data: {
        githubId: 1001,
        fullName: "team-alpha/alpha-frontend",
        name: "alpha-frontend",
        owner: "team-alpha",
        githubUrl: "https://github.com/team-alpha/alpha-frontend",
      },
    }),
    prisma.repository.create({
      data: {
        githubId: 1002,
        fullName: "team-alpha/alpha-backend",
        name: "alpha-backend",
        owner: "team-alpha",
        githubUrl: "https://github.com/team-alpha/alpha-backend",
      },
    }),
    prisma.repository.create({
      data: {
        githubId: 2001,
        fullName: "team-beta/beta-api",
        name: "beta-api",
        owner: "team-beta",
        githubUrl: "https://github.com/team-beta/beta-api",
      },
    }),
    prisma.repository.create({
      data: {
        githubId: 2002,
        fullName: "team-beta/beta-mobile",
        name: "beta-mobile",
        owner: "team-beta",
        githubUrl: "https://github.com/team-beta/beta-mobile",
      },
    }),
    prisma.repository.create({
      data: {
        githubId: 3001,
        fullName: "team-gamma/gamma-tools",
        name: "gamma-tools",
        owner: "team-gamma",
        githubUrl: "https://github.com/team-gamma/gamma-tools",
      },
    }),
    prisma.repository.create({
      data: {
        githubId: 3002,
        fullName: "team-gamma/gamma-docs",
        name: "gamma-docs",
        owner: "team-gamma",
        githubUrl: "https://github.com/team-gamma/gamma-docs",
      },
    }),
  ]);

  const [alphaFrontend, alphaBackend, betaApi, betaMobile, gammaTools, gammaDocs] = repositories;

  // Map repositories to teams
  const teamRepositories: Record<string, typeof repositories> = {
    [teamAlpha.id]: [alphaFrontend, alphaBackend],
    [teamBeta.id]: [betaApi, betaMobile],
    [teamGamma.id]: [gammaTools, gammaDocs],
  };

  // Map team members for commit generation
  const teamMembers: Record<string, { userId: string; name: string; email: string }[]> = {
    [teamAlpha.id]: [
      { userId: admin1.id, name: admin1.name ?? "Admin One", email: admin1.email },
      { userId: alice.id, name: alice.name ?? "Alice", email: alice.email },
      { userId: bob.id, name: bob.name ?? "Bob", email: bob.email },
    ],
    [teamBeta.id]: [
      { userId: admin2.id, name: admin2.name ?? "Admin Two", email: admin2.email },
      { userId: charlie.id, name: charlie.name ?? "Charlie", email: charlie.email },
      { userId: diana.id, name: diana.name ?? "Diana", email: diana.email },
    ],
    [teamGamma.id]: [
      { userId: admin3.id, name: admin3.name ?? "Admin Three", email: admin3.email },
      { userId: eve.id, name: eve.name ?? "Eve", email: eve.email },
    ],
  };

  // Generate commit records over the last 90 days
  const now = new Date();
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  const commitRecords: {
    sha: string;
    message: string;
    authorDate: Date;
    authorName: string;
    authorEmail: string;
    userId: string;
    repositoryId: string;
  }[] = [];

  for (const team of teams) {
    const members = teamMembers[team.id];
    const repos = teamRepositories[team.id];

    for (const repo of repos) {
      const numCommits = randomInt(15, 30);
      for (let i = 0; i < numCommits; i++) {
        const author = members[randomInt(0, members.length - 1)];
        const message = COMMIT_MESSAGES[randomInt(0, COMMIT_MESSAGES.length - 1)];
        const authorDate = randomDate(ninetyDaysAgo, now);
        const sha = Array.from({ length: 40 }, () =>
          "abcdef0123456789"[randomInt(0, 15)]
        ).join("");

        commitRecords.push({
          sha,
          message,
          authorDate,
          authorName: author.name,
          authorEmail: author.email,
          userId: author.userId,
          repositoryId: repo.id,
        });
      }
    }
  }

  // Sort commits by date for realism
  commitRecords.sort((a, b) => a.authorDate.getTime() - b.authorDate.getTime());

  // Insert commits in batches to avoid overwhelming the database
  const batchSize = 50;
  for (let i = 0; i < commitRecords.length; i += batchSize) {
    const batch = commitRecords.slice(i, i + batchSize);
    await prisma.commitRecord.createMany({
      data: batch,
      skipDuplicates: true,
    });
  }

  console.log(
    `Seed completed successfully: ${users.length} users, ${teams.length} teams, ${repositories.length} repositories, ${commitRecords.length} commit records`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
