import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Backdrop } from "@/components/backdrop";
import { Notice } from "@/components/notice";
import { num } from "@/lib/format";
import { GitHubError } from "@/lib/github";
import { pageMetadata, SITE } from "@/lib/site";
import { isLogin, loadWrapped } from "@/lib/wrapped";

type Props = { params: Promise<{ left: string; right: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { left, right } = await params;
  if (!isLogin(left) || !isLogin(right)) return { title: SITE.name, robots: { index: false } };
  return pageMetadata({ title: `@${left} vs @${right} | ${SITE.name}`, description: `@${left} and @${right} compared: commits, streaks, active days, stars and more.`, path: `/vs/${left}/${right}`, index: false });
}

export default async function VersusPage({ params }: Props) {
  const { left, right } = await params;
  if (!isLogin(left) || !isLogin(right)) return <Notice kind="not-found" />;
  const result = await Promise.all([loadWrapped(left), loadWrapped(right)]).catch((error: unknown) => {
    if (error instanceof GitHubError) return error.kind;
    throw error;
  });
  if (typeof result === "string") return <Notice kind={result} />;

  const [a, b] = result;
  const rows: Array<[string, number, number]> = [
    ["Contributions", a.total, b.total],
    ["Commits", a.commits, b.commits],
    ["Longest streak", a.streak.length, b.streak.length],
    ["Active days", a.activeDays, b.activeDays],
    ["Best day", a.peakDay.count, b.peakDay.count],
    ["Pull requests", a.pullRequests, b.pullRequests],
    ["Reviews", a.reviews, b.reviews],
    ["Stars", a.stars, b.stars],
    ["Languages", a.languages.length, b.languages.length],
  ];
  const score = rows.reduce((sum, [, one, two]) => sum + Math.sign(one - two), 0);

  return (
    <main className="versus">
      <Backdrop scene="ripple" palette="lime" />
      <GlassCard padding="0px" className="table-card">
        <h1 className="title">{score === 0 ? "It’s a draw. Merge already" : `@${score > 0 ? a.login : b.login} takes ${a.year}`}</h1>
        {/* The rows are laid out as grids, so the table parts are named for screen readers. */}
        <table role="table" style={{ "--long": Math.max(a.login.length, b.login.length) + 1 } as CSSProperties}>
          <thead role="rowgroup"><tr role="row"><th role="columnheader">@{a.login}</th><td role="cell">vs</td><th role="columnheader">@{b.login}</th></tr></thead>
          <tbody role="rowgroup">
            {rows.map(([label, one, two]) => (
              <tr key={label} role="row" style={{ "--share": one + two ? one / (one + two) : 0.5 } as CSSProperties}>
                <td role="cell" data-won={one >= two}>{num(one)}</td>
                <th role="rowheader">{label}</th>
                <td role="cell" data-won={two >= one}>{num(two)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
      <div className="row">
        <GlassButton href={`/${a.login}`} variant="filled" tint="#fff" className="light">Back to @{a.login}</GlassButton>
        <GlassButton href={`/${b.login}`}>See @{b.login}’s year</GlassButton>
      </div>
    </main>
  );
}
