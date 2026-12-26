import { num, percent } from "./format";
import type { Repo, Status } from "./types";

type Signals = {
  activeRatio: number;
  activeDays: number;
  weekendShare: number;
  repos: Repo[];
  repoCount: number;
};

/** How far a number has come from ordinary (0) to remarkable (1). */
const reach = (value: number, ordinary: number, remarkable: number) => Math.min(1, (value - ordinary) / (remarkable - ordinary));

/**
 * Your relationship with your code, judged on the evidence. Every status is scored on how remarkable its sign is,
 * and the strongest wins. People who look up their year are active most days, so that alone cannot settle it.
 */
export function commitStatus({ activeRatio, activeDays, weekendShare, repos, repoCount }: Signals): Status {
  const commits = repos.reduce((sum, repo) => sum + repo.commits, 0);
  const topShare = commits > 0 ? repos[0].commits / commits : 0;

  const verdicts: Array<{ score: number; status: Status }> = [
    {
      score: reach(activeRatio, 0.6, 1),
      status: {
        id: "committed",
        title: "Committed",
        line: `Rings and everything. You showed up on **${num(activeDays)} days** this year, which is **${percent(activeRatio)}** of them.`,
      },
    },
    {
      score: commits >= 20 ? reach(topShare, 0.5, 1) : 0,
      status: {
        id: "steady",
        title: "Going steady",
        line: `You only have eyes for **${repos[0]?.name}**. It got **${percent(topShare)}** of your public commits.`,
      },
    },
    {
      score: reach(repoCount, 10, 40),
      status: {
        id: "open",
        title: "Seeing other repos",
        line: `**${num(repoCount)} repos**, no strings attached. They probably know about each other.`,
      },
    },
    {
      // Two days out of seven is 29%, so anything past that is a choice.
      score: activeDays >= 10 ? reach(weekendShare, 0.29, 0.42) : 0,
      status: {
        id: "weekend",
        title: "Weekend fling",
        line: `Weekdays are for work. **${percent(weekendShare)}** of your contributions happened on a Saturday or Sunday.`,
      },
    },
  ];
  const strongest = verdicts.reduce((best, verdict) => (verdict.score > best.score ? verdict : best));
  if (strongest.score >= 0.1) return strongest.status;
  return {
    id: "complicated",
    title: "It’s complicated",
    line: `You were around on **${num(activeDays)} days**, then you weren’t, then you were. The repo noticed.`,
  };
}
