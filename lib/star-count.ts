export type Repo = { full_name: string; fork: boolean; stargazers_count: number; created_at: string };

/** One week of new stars, as GitHub returns it. days starts on Sunday. */
export type StarWeek = { week: number; days: number[] };

export type Stars = { overall: number; thisYear: number };

const DAY = 86_400;

/** Looking further than this adds almost nothing, and GitHub has to be asked about each one. */
const MOST_REPOS = 50;

/** New stars that arrived inside the year. The first and last weeks usually reach into another one. */
export function starsIn(weeks: StarWeek[], year: number) {
  const start = Date.UTC(year, 0, 1) / 1000;
  const end = Date.UTC(year + 1, 0, 1) / 1000;
  return weeks.reduce((sum, { week, days }) => sum + days.reduce((part, count, day) => {
    const at = week + day * DAY;
    return at >= start && at < end ? part + count : part;
  }, 0), 0);
}

/** Every star on a repo made this year was earned this year, so only older repos have to be looked up. */
export function sortRepos(repos: Repo[], year: number) {
  const starred = repos.filter(({ fork, stargazers_count }) => !fork && stargazers_count > 0);
  const sum = (some: Repo[]) => some.reduce((total, { stargazers_count }) => total + stargazers_count, 0);
  const isNew = ({ created_at }: Repo) => Number(created_at.slice(0, 4)) >= year;
  const older = starred.filter((repo) => !isNew(repo)).sort((a, b) => b.stargazers_count - a.stargazers_count);
  return { overall: sum(starred), fresh: sum(starred.filter(isNew)), older: older.slice(0, MOST_REPOS).map(({ full_name }) => full_name) };
}
