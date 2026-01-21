import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data (idempotent)
  await prisma.commitRecord.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.repository.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // Upsert admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { passwordHash: hashedPassword, role: "ADMIN" },
    create: {
      email: "admin@example.com",
      passwordHash: hashedPassword,
      name: "Admin User",
      role: "ADMIN",
    },
  });

  // Create demo team
  const team = await prisma.team.create({
    data: {
      name: "Demo Team",
      slug: "demo-team",
      adminId: admin.id,
      members: {
        create: {
          userId: admin.id,
          role: "ADMIN",
        },
      },
    },
    include: {
      members: true,
    },
  });

  // Create demo team members
  const member1 = await prisma.user.create({
    data: {
      email: "alice@example.com",
      passwordHash: hashedPassword,
      name: "Alice",
      role: "MEMBER",
    },
  });

  const member2 = await prisma.user.create({
    data: {
      email: "bob@example.com",
      passwordHash: hashedPassword,
      name: "Bob",
      role: "MEMBER",
    },
  });

  await prisma.teamMember.create({
    data: {
      teamId: team.id,
      userId: member1.id,
      role: "MEMBER",
    },
  });

  await prisma.teamMember.create({
    data: {
      teamId: team.id,
      userId: member2.id,
      role: "MEMBER",
    },
  });

  // Create sample repository
  const repository = await prisma.repository.create({
    data: {
      githubId: 123456,
      fullName: "demo-org/demo-repo",
      name: "demo-repo",
      owner: "demo-org",
      githubUrl: "https://github.com/demo-org/demo-repo",
    },
  });

  // Create sample commit records in the last 7 days
  const now = new Date();
  const sampleCommits = [
    {
      sha: "abc123def456abc123def456abc123def456abc1",
      message: "Initial commit",
      authorDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      authorName: "Alice",
      authorEmail: "alice@example.com",
      userId: member1.id,
      repositoryId: repository.id,
    },
    {
      sha: "def456abc123def456abc123def456abc123def4",
      message: "Add feature X",
      authorDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      authorName: "Bob",
      authorEmail: "bob@example.com",
      userId: member2.id,
      repositoryId: repository.id,
    },
    {
      sha: "ghi789jkl012ghi789jkl012ghi789jkl012ghi7",
      message: "Fix bug Y",
      authorDate: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      authorName: "Alice",
      authorEmail: "alice@example.com",
      userId: member1.id,
      repositoryId: repository.id,
    },
    {
      sha: "jkl012ghi789jkl012ghi789jkl012ghi789jkl0",
      message: "Update docs",
      authorDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      authorName: "Bob",
      authorEmail: "bob@example.com",
      userId: member2.id,
      repositoryId: repository.id,
    },
    {
      sha: "mno345pqr678mno345pqr678mno345pqr678mno3",
      message: "Refactor module Z",
      authorDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      authorName: "Alice",
      authorEmail: "alice@example.com",
      userId: member1.id,
      repositoryId: repository.id,
    },
  ];

  for (const commit of sampleCommits) {
    await prisma.commitRecord.create({
      data: commit,
    });
  }

  console.log("Seed completed successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
