import type { Metadata } from "next";
import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { Notice } from "@/components/notice";
import { num } from "@/lib/format";
import { GitHubError } from "@/lib/github";
import { isLogin, loadWrapped } from "@/lib/wrapped";

type Props = { params: Promise<{ left: string; right: string }> };

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Head to head | Git Wrapped" };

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
    ["Longest streak", a.streak.length, b.streak.length],
    ["Active days", a.activeDays, b.activeDays],
    ["Best day", a.peakDay.count, b.peakDay.count],
    ["Pull requests", a.pullRequests, b.pullRequests],
    ["Reviews", a.reviews, b.reviews],
    ["Languages", a.languages.length, b.languages.length],
  ];
  const score = rows.reduce((sum, [, one, two]) => sum + Math.sign(one - two), 0);

  return (
    <main className="versus">
      <Backdrop scene="ripple" palette="lime" />
      <h1 className="title">{score === 0 ? "It’s a draw. Merge already" : `@${score > 0 ? a.login : b.login} takes ${a.year}`}</h1>
      <table>
        <thead><tr><th scope="col">@{a.login}</th><td /><th scope="col">@{b.login}</th></tr></thead>
        <tbody>
          {rows.map(([label, one, two]) => (
            <tr key={label}>
              <td data-won={one >= two}>{num(one)}</td>
              <th scope="row">{label}</th>
              <td data-won={two >= one}>{num(two)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row">
        <Link className="pill" href={`/${a.login}`}>Back to @{a.login}</Link>
        <Link className="ghost" href={`/${b.login}`}>See @{b.login}’s year</Link>
      </div>
    </main>
  );
}
