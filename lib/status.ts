import { num, percent } from "./format";
import type { Repo, Status } from "./types";

type Signals = {
  activeRatio: number;
  activeDays: number;
  weekendShare: number;
  repos: Repo[];
  repoCount: number;
};

/** Your relationship with your code, judged on the evidence. First match wins. */
export function commitStatus({ activeRatio, activeDays, weekendShare, repos, repoCount }: Signals): Status {
  const commits = repos.reduce((sum, repo) => sum + repo.commits, 0);
  const topShare = commits > 0 ? repos[0].commits / commits : 0;

  if (activeRatio >= 0.6) {
    return {
      id: "committed",
      title: "Committed",
      line: `Rings and everything. You showed up on **${num(activeDays)} days** this year, which is **${percent(activeRatio)}** of them.`,
    };
  }
  if (weekendShare >= 0.4) {
    return {
      id: "weekend",
      title: "Weekend fling",
      line: `Weekdays are for work. **${percent(weekendShare)}** of your contributions happened on a Saturday or Sunday.`,
    };
  }
  if (topShare >= 0.7 && commits >= 20) {
    return {
      id: "steady",
      title: "Going steady",
      line: `You only have eyes for **${repos[0].name}**. It got **${percent(topShare)}** of your public commits.`,
    };
  }
  if (repoCount >= 12) {
    return {
      id: "open",
      title: "Seeing other repos",
      line: `**${num(repoCount)} repos**, no strings attached. They probably know about each other.`,
    };
  }
  return {
    id: "complicated",
    title: "It’s complicated",
    line: `You were around on **${num(activeDays)} days**, then you weren’t, then you were. The repo noticed.`,
  };
}
