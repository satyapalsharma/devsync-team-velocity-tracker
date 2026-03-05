import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/src/lib/prisma";
import { requireAuth } from "@/src/lib/auth-middleware";
import { fetchUserRepos, fetchRepositoryCommits } from "@/src/lib/github";
import { logger } from "@/src/lib/logger";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const user = await requireAuth(req, res);
    if (!user) return;

    const accessToken = user.githubAccessToken;
    if (!accessToken) {
      return res.status(400).json({
        error: "GitHub access token not found. Please connect your GitHub account.",
      });
    }

    // Fetch all user repositories
    const repos = await fetchUserRepos(accessToken);

    if (!repos.length) {
      return res.status(200).json({
        syncedRepos: 0,
        syncedCommits: 0,
        errors: [],
      });
    }

    // Upsert repositories
    const syncedRepos: number[] = [];
    for (const repo of repos) {
      await prisma.repository.upsert({
        where: { githubId: repo.id },
        update: {
          fullName: repo.full_name,
          name: repo.name,
          owner: repo.owner.login,
          githubUrl: repo.html_url,
        },
        create: {
          githubId: repo.id,
          fullName: repo.full_name,
          name: repo.name,
          owner: repo.owner.login,
          githubUrl: repo.html_url,
          userId: user.id,
        },
      });
      syncedRepos.push(repo.id);
    }

    // Compute since date (one month ago)
    const since = new Date();
    since.setMonth(since.getMonth() - 1);
    const sinceISO = since.toISOString();

    // Fetch commits for up to 10 repos
    const reposToProcess = repos.slice(0, 10);
    let syncedCommits = 0;
    const errors: string[] = [];

    // Get all users for matching author email/name
    const allUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true },
    });

    for (const repo of reposToProcess) {
      try {
        const commits = await fetchRepositoryCommits(
          accessToken,
          repo.owner.login,
          repo.name,
          user.name || user.email,
          sinceISO
        );

        // Find the repository record in DB
        const repository = await prisma.repository.findUnique({
          where: { githubId: repo.id },
        });

        if (!repository) {
          errors.push(`Repository not found in DB: ${repo.full_name}`);
          continue;
        }

        for (const commit of commits) {
          try {
            // Skip commits without author email
            const authorEmail = commit.commit.author.email;
            const authorName = commit.commit.author.name;

            if (!authorEmail) {
              continue;
            }

            // Match userId by email or name (prefer email)
            let matchedUserId: string | undefined;

            const emailMatch = allUsers.find(
              (u) => u.email.toLowerCase() === authorEmail.toLowerCase()
            );
            if (emailMatch) {
              matchedUserId = emailMatch.id;
            } else {
              const nameMatch = allUsers.find(
                (u) => u.name && u.name.toLowerCase() === authorName.toLowerCase()
              );
              if (nameMatch) {
                matchedUserId = nameMatch.id;
              }
            }

            await prisma.commitRecord.upsert({
              where: {
                sha_repositoryId: {
                  sha: commit.sha,
                  repositoryId: repository.id,
                },
              },
              update: {
                message: commit.commit.message,
                authorDate: new Date(commit.commit.author.date),
                authorName: authorName,
                authorEmail: authorEmail,
                userId: matchedUserId,
              },
              create: {
                sha: commit.sha,
                message: commit.commit.message,
                authorDate: new Date(commit.commit.author.date),
                authorName: authorName,
                authorEmail: authorEmail,
                userId: matchedUserId,
                repositoryId: repository.id,
              },
            });

            syncedCommits++;
          } catch (commitError) {
            const errorMessage = commitError instanceof Error ? commitError.message : String(commitError);
            errors.push(`Commit ${commit.sha}: ${errorMessage}`);
            logger.warn("Failed to sync commit", { error: errorMessage, sha: commit.sha });
          }
        }

        // Rate limit: delay 500ms between repos
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (repoError) {
        const errorMessage = repoError instanceof Error ? repoError.message : String(repoError);

        // Handle rate limit errors
        if (
          repoError instanceof Error &&
          (repoError.message.includes("403") || repoError.message.includes("429"))
        ) {
          logger.warn("GitHub rate limit hit during sync", { repo: repo.full_name });
          return res.status(429).json({
            error: "GitHub API rate limit exceeded. Please try again later.",
            retryAfter: 60,
          });
        }

        errors.push(`Repo ${repo.full_name}: ${errorMessage}`);
        logger.warn("Failed to fetch commits for repo", { error: errorMessage, repo: repo.full_name });
      }
    }

    return res.status(200).json({
      syncedRepos: syncedRepos.length,
      syncedCommits,
      errors,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("GitHub sync failed", { error: errorMessage });
    return res.status(500).json({
      error: "Internal server error",
      details: errorMessage,
    });
  }
}
