export type Day = { date: string; count: number };

export type Repo = {
  owner: string;
  name: string;
  description: string | null;
  commits: number;
  stars: number;
  language: string | null;
  /** ISO date of the first commit made there this year. */
  firstCommit: string | null;
};

export type YearTotal = { year: number; total: number };

/** What we get from GitHub (or the demo generator), before any maths. */
export type RawYear = {
  login: string;
  name: string | null;
  avatar: string | null;
  createdAt: string;
  year: number;
  days: Day[];
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  /** Repos they made this year. Each one counts as a contribution. */
  created: number;
  /** Private contributions. GitHub says how many there were, and nothing else. */
  hidden: number;
  repos: Repo[];
  repoCount: number;
  years: YearTotal[];
};

export type StatusId = "committed" | "steady" | "open" | "weekend" | "complicated";

export type Status = { id: StatusId; title: string; line: string };

export type Language = { name: string; commits: number; share: number };

export type Streak = { length: number; start: string; end: string };

export type Wrapped = {
  login: string;
  name: string;
  avatar: string | null;
  year: number;
  days: Day[];
  total: number;
  lastTotal: number | null;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  /** Repos they made this year. Each one counts as a contribution. */
  created: number;
  /** Private contributions. GitHub says how many there were, and nothing else. */
  hidden: number;
  repos: Repo[];
  repoCount: number;
  /** Stars on the reader's own repos that they pushed to this year. */
  stars: number;
  languages: Language[];
  streak: Streak;
  peakDay: Day;
  months: number[];
  weekdays: number[];
  activeDays: number;
  first: { date: string; repo: string | null };
  status: Status;
  years: YearTotal[];
};
