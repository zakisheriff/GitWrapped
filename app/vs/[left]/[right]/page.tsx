import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { Backdrop } from "@/components/backdrop";
import { Notice } from "@/components/notice";
import { ShareDuel } from "@/components/share-duel";
import { num } from "@/lib/format";
import { GitHubError } from "@/lib/github";
import { pageMetadata, SITE } from "@/lib/site";
import { buildDuel } from "@/lib/versus";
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

  const duel = buildDuel(...result);
  const { players: [a, b], rows, winner, headline } = duel;

  return (
    <main className="versus">
      <Backdrop scene="ripple" palette="lime" />
      <GlassCard padding="0px" className="table-card">
        <div className="ring" style={{ "--long": Math.max(a.login.length, b.login.length) + 1 } as CSSProperties}>
          {duel.players.map(({ login, avatar }, side) => (
            <a key={side} href={`/${login}`} className="corner">
              <Avatar login={login} src={avatar} won={winner === side} />
              {winner === side && <b>Winner</b>}
              <span>@{login}</span>
            </a>
          ))}
          <i>vs</i>
        </div>
        <h1 className="title">{headline}</h1>
        <p className="score" role="img" aria-label={`Rounds won: @${a.login} ${a.score}, @${b.login} ${b.score}`}>
          <span data-won={winner === 0}>{a.score}</span><i>–</i><span data-won={winner === 1}>{b.score}</span>
        </p>
        <p className="lead">rounds won</p>
        {/* The rows are laid out as grids, so the table parts are named for screen readers. */}
        <table role="table">
          <thead role="rowgroup" className="sr-only"><tr role="row"><th role="columnheader">@{a.login}</th><td role="cell">vs</td><th role="columnheader">@{b.login}</th></tr></thead>
          <tbody role="rowgroup">
            {rows.map(([label, one, two]) => (
              <tr key={label} role="row" style={{ "--share": one + two ? one / (one + two) : 0.5 } as CSSProperties}>
                <td role="cell" data-won={one > two}>{num(one)}</td>
                <th role="rowheader">{label}</th>
                <td role="cell" data-won={two > one}>{num(two)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
      <ShareDuel duel={duel} />
      <div className="row">
        <GlassButton href={`/${a.login}`}>See @{a.login}’s year</GlassButton>
        <GlassButton href={`/${b.login}`}>See @{b.login}’s year</GlassButton>
      </div>
    </main>
  );
}
