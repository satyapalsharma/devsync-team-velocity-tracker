export interface GitHubRepo {
  id: number;
  full_name: string;
  name: string;
  owner: { login: string };
  html_url: string;
}

export interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      email: string;
      date: string;
    };
  };
}

const GITHUB_API_BASE = "https://api.github.com";

function getAuthHeaders(accessToken: string): HeadersInit {
  return {
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/vnd.github.v3+json",
  };
}

function parseLinkHeader(linkHeader: string | null): string | null {
  if (!linkHeader) return null;
  const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
  return match ? match[1] : null;
}

export async function fetchUserRepos(
  accessToken: string
): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let url = `${GITHUB_API_BASE}/user/repos?per_page=100&sort=updated`;
  let pageCount = 0;
  const maxPages = 5;

  while (url && pageCount < maxPages) {
    pageCount++;
    const response = await fetch(url, {
      headers: getAuthHeaders(accessToken),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `GitHub API error (${response.status}): ${text}`
      );
    }

    const data: GitHubRepo[] = await response.json();
    repos.push(...data);

    const nextUrl = parseLinkHeader(response.headers.get("link"));
    url = nextUrl || null;
  }

  return repos;
}

export async function fetchRepositoryCommits(
  accessToken: string,
  owner: string,
  repo: string,
  username: string,
  since: string
): Promise<GitHubCommit[]> {
  const url = new URL(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/commits`
  );
  url.searchParams.set("author", username);
  url.searchParams.set("since", since);
  url.searchParams.set("per_page", "100");

  const response = await fetch(url.toString(), {
    headers: getAuthHeaders(accessToken),
  });

  if (!response.ok) {
    const text = await response.text();
    if (response.status === 409) {
      // Empty repository or commits disabled
      return [];
    }
    throw new Error(
      `GitHub API error (${response.status}): ${text}`
    );
  }

  const data: GitHubCommit[] = await response.json();
  return data;
}
