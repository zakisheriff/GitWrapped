import { dateParts, weekday } from "./format";
import { commitStatus } from "./status";
import type { Day, Language, RawYear, Repo, Streak, Wrapped } from "./types";

export function longestStreak(days: Day[]): Streak {
  let best: Streak = { length: 0, start: "", end: "" };
  let length = 0;
  let start = "";
  for (const { date, count } of days) {
    if (count === 0) {
      length = 0;
      continue;
    }
    if (length === 0) start = date;
    length += 1;
    if (length > best.length) best = { length, start, end: date };
  }
  return best;
}

/** Languages ranked by commits made in repos where they are the main language. */
export function rankLanguages(repos: Repo[]): Language[] {
  const totals = new Map<string, number>();
  for (const { language, commits } of repos) {
    if (language) totals.set(language, (totals.get(language) ?? 0) + commits);
  }
  const all = [...totals.values()].reduce((sum, value) => sum + value, 0);
  return [...totals]
    .map(([name, commits]) => ({ name, commits, share: all ? commits / all : 0 }))
    .sort((a, b) => b.commits - a.commits);
}

export function buildWrapped(raw: RawYear, today: string): Wrapped {
  const days = raw.days
    .filter(({ date }) => date <= today && dateParts(date).year === raw.year)
    .sort((a, b) => a.date.localeCompare(b.date));
  const repos = [...raw.repos].sort((a, b) => b.commits - a.commits);

  const months = Array<number>(12).fill(0);
  const weekdays = Array<number>(7).fill(0);
  let total = 0;
  let activeDays = 0;
  let peakDay: Day = { date: `${raw.year}-01-01`, count: 0 };
  for (const day of days) {
    total += day.count;
    if (day.count > 0) activeDays += 1;
    if (day.count > peakDay.count) peakDay = day;
    months[dateParts(day.date).month] += day.count;
    weekdays[weekday(day.date)] += day.count;
  }

  const firstDate = days.find(({ count }) => count > 0)?.date ?? `${raw.year}-01-01`;
  const firstRepo = repos.find(({ firstCommit }) => firstCommit?.slice(0, 10) === firstDate);

  return {
    login: raw.login,
    name: raw.name?.trim().split(/\s+/)[0] || raw.login,
    avatar: raw.avatar,
    year: raw.year,
    days,
    total,
    lastTotal: raw.years.find(({ year }) => year === raw.year - 1)?.total ?? null,
    commits: raw.commits,
    pullRequests: raw.pullRequests,
    issues: raw.issues,
    reviews: raw.reviews,
    created: raw.created,
    hidden: raw.hidden,
    repos,
    repoCount: raw.repoCount,
    stars: repos
      .filter(({ owner }) => owner.toLowerCase() === raw.login.toLowerCase())
      .reduce((sum, repo) => sum + repo.stars, 0),
    languages: rankLanguages(repos),
    streak: longestStreak(days),
    peakDay,
    months,
    weekdays,
    activeDays,
    first: { date: firstDate, repo: firstRepo?.name ?? null },
    status: commitStatus({
      activeRatio: days.length ? activeDays / days.length : 0,
      activeDays,
      weekendShare: total ? (weekdays[0] + weekdays[6]) / total : 0,
      repos,
      repoCount: raw.repoCount,
    }),
    years: [...raw.years]
      .map((entry) => (entry.year === raw.year ? { ...entry, total } : entry))
      .sort((a, b) => a.year - b.year),
  };
}
