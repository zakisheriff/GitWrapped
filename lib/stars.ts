import "server-only";
import { unstable_cache } from "next/cache";
import { sortRepos, starsIn, type Repo, type Stars, type StarWeek } from "./star-count";
import { githubToken } from "./token";

async function rest<T>(path: string) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Authorization: `Bearer ${await githubToken()}`, Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return { body: (await response.json()) as T, link: response.headers.get("link") ?? "" };
}

async function loadStars(login: string, year: number): Promise<Stars> {
  const page = (at: number) => rest<Repo[]>(`/users/${login}/repos?type=owner&per_page=100&page=${at}`);
  const first = await page(1);
  const last = Number(first.link.match(/[?&]page=(\d+)[^>]*>; rel="last"/)?.[1] ?? 1);
  const more = await Promise.all(Array.from({ length: last - 1 }, (_, at) => page(at + 2)));
  const { overall, fresh, older } = sortRepos([first, ...more].flatMap(({ body }) => body), year);
  // Newest first, thirty weeks to a page, so two pages always reach back past January.
  const weeks = await Promise.all(older.flatMap((name) => [1, 2].map((at) => rest<StarWeek[]>(`/repos/${name}/stargazers/history?per_page=30&page=${at}`))));
  return { overall, thisYear: fresh + starsIn(weeks.flatMap(({ body }) => body), year) };
}

/** The ten minutes are part of the key, for the same reason as in github.ts: nobody is shown an old count first. */
const starsAt = unstable_cache((login: string, year: number, _slot: number) => loadStars(login, year), ["github-stars-1"], { revalidate: 600 });

/** Null when GitHub does not answer. The rest of the comparison still works without it. */
export const fetchStars = (login: string, year: number): Promise<Stars | null> =>
  starsAt(login.toLowerCase(), year, Math.floor(Date.now() / 600_000)).catch(() => null);
