import type { Day, RawYear, Repo } from "./types";

/** Small seeded generator so the demo tells the same story every time. */
export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const REPOS: Array<[string, string, string, number, number]> = [
  ["midnight-deploys", "Ships on Fridays. Regrets on Saturdays.", "TypeScript", 612, 1840],
  ["left-pad-again", "We learned nothing.", "JavaScript", 341, 402],
  ["tiny-raytracer", "A weekend project, four months in.", "Rust", 228, 977],
  ["dotfiles", "Works on my machine, by definition.", "Shell", 97, 31],
  ["regex-therapy", "Talk through your lookbehinds.", "Python", 84, 256],
  ["css-is-fine", "It is fine.", "CSS", 41, 88],
  ["todo-app-9", "This one is different.", "TypeScript", 33, 4],
  ["kernel-notes", "Reading, slowly.", "C", 18, 12],
];

export function demoYear(year: number, today = `${year}-12-31`): RawYear {
  const random = seeded(2026);
  const days: Day[] = [];
  const cursor = new Date(Date.UTC(year, 0, 1));
  for (let index = 0; cursor.getUTCFullYear() === year; index += 1) {
    const weekend = cursor.getUTCDay() % 6 === 0;
    const onARoll = index > 92 && index < 136;
    const season = 1 + Math.sin((index / 365) * Math.PI * 3) * 0.5;
    const quiet = random() < (weekend ? 0.62 : 0.4);
    const count = index < 2 ? 0 : quiet && !onARoll ? 0 : Math.ceil(random() * 11 * season);
    days.push({ date: cursor.toISOString().slice(0, 10), count });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  days[270].count = 47;

  const firstDay = days.find(({ count }) => count > 0)!.date;
  // Commits, pull requests, reviews and issues have to add up to the total.
  const total = days.reduce((sum, { date, count }) => sum + (date <= today ? count : 0), 0);
  const [pullRequests, issues, reviews] = [0.08, 0.03, 0.05].map((share) => Math.round(total * share));
  const commits = total - pullRequests - issues - reviews;
  const weight = REPOS.reduce((sum, repo) => sum + repo[3], 0);
  const repos: Repo[] = REPOS.map(([name, description, language, share, stars], index) => ({
    owner: "demo",
    name,
    description,
    language,
    commits: Math.round((share / weight) * commits),
    stars,
    firstCommit: index === 3 ? firstDay : days[12 + index * 23].date,
  }));

  return {
    login: "demo",
    name: "Robin",
    avatar: null,
    createdAt: `${year - 5}-03-14T09:26:53Z`,
    year,
    days,
    commits,
    pullRequests,
    issues,
    reviews,
    created: 0,
    hidden: 0,
    repos,
    repoCount: repos.length,
    years: [
      { year: year - 5, total: 86 },
      { year: year - 4, total: 412 },
      { year: year - 3, total: 1310 },
      { year: year - 2, total: 745 },
      { year: year - 1, total: 1092 },
      { year, total: 0 },
    ],
  };
}
