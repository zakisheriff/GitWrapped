import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import type { Metadata } from "next";
import { StarLink } from "@/components/star-link";
import { redirect } from "next/navigation";
import type { CSSProperties } from "react";
import { AddRival } from "@/components/add-rival";
import { Avatar } from "@/components/avatar";
import { Backdrop } from "@/components/backdrop";
import { HomeButton } from "@/components/home-button";
import { Cross } from "@/components/icons";
import { Notice } from "@/components/notice";
import { ShareDuel } from "@/components/share-duel";
import { shortNum } from "@/lib/format";
import { GitHubError, type GitHubErrorKind } from "@/lib/github";
import { isLogin, storyPath } from "@/lib/login";
import { readable, withoutLink } from "@/lib/retry";
import { pageMetadata, SITE } from "@/lib/site";
import { fetchStars } from "@/lib/stars";
import { buildDuel, MAX_PLAYERS, standings, versusPath, type Contender, type Duel } from "@/lib/versus";
import { loadWrapped } from "@/lib/wrapped";
import { wrappedYear } from "@/lib/year";

type Props = { params: Promise<{ names: string[] }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { names } = await params;
  if (!names.every(isLogin)) return { title: SITE.name, robots: { index: false } };
  const all = names.slice(0, MAX_PLAYERS).map((name) => `@${name}`);
  return pageMetadata({ title: `${all.join(" vs ")} | ${SITE.name}`, description: `${all.join(", ")} compared: commits, streaks, active days, stars and more.`, path: versusPath(names), index: false });
}

async function look(login: string): Promise<Contender | GitHubErrorKind> {
  if (!isLogin(login)) return "not-found";
  try {
    const stars = fetchStars(login, wrappedYear());
    return { ...(await loadWrapped(login)), stars: await stars };
  } catch (error) {
    if (error instanceof GitHubError) return error.kind;
    throw error;
  }
}

const Remove = ({ duel, login }: { duel: Duel; login: string }) => {
  const props = { href: withoutLink(duel.players.map((player) => player.login), login), variant: "clear", size: "sm", className: "remove", "aria-label": `Remove @${login}` } as const;
  return duel.players.length > 4 ? <GlassButton {...props} icon={<Cross />} /> : <GlassButton {...props}>Remove</GlassButton>;
};

/** Two people, side by side, with a bar showing how they split each total. */
function Pair({ duel }: { duel: Duel }) {
  const { players: [a, b], rounds, winner, headline } = duel;
  return (
    <GlassCard padding="0px" className="table-card">
      <div className="ring" style={{ "--long": Math.max(a.login.length, b.login.length) + 1 } as CSSProperties}>
        {duel.players.map(({ login, avatar }, side) => (
          <div key={login} className="seat">
            <a href={storyPath(login)} className="corner">
              <Avatar login={login} src={avatar} won={winner === side} />
              {winner === side && <b>Winner</b>}
              <span>@{login}</span>
            </a>
            <Remove duel={duel} login={login} />
          </div>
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
          {rounds.map(({ label, values: [one, two], winner: won }) => (
            <tr key={label} role="row" style={{ "--share": one + two ? one / (one + two) : 0.5 } as CSSProperties}>
              <td role="cell" data-won={won === 0}>{shortNum(one)}</td>
              <th role="rowheader">{label}</th>
              <td role="cell" data-won={won === 1}>{shortNum(two)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </GlassCard>
  );
}

/** Three or more people, in order of rounds won. */
function Group({ duel }: { duel: Duel }) {
  const order = standings(duel);
  const long = Math.max(...order.map(({ login }) => login.length)) + 1;
  return (
    <GlassCard padding="0px" className="table-card group" style={{ "--count": order.length, "--long": long } as CSSProperties}>
      <ol className="crowd">
        {order.map(({ login, avatar, score, at }) => (
          <li key={login} className="seat">
            <a href={storyPath(login)} className="corner" data-won={duel.winner === at}>
              <Avatar login={login} src={avatar} won={duel.winner === at} />
              {duel.winner === at && <b>Winner</b>}
              <span>@{login}</span>
              <strong aria-label={`${score} rounds won`}>{score}</strong>
            </a>
            <Remove duel={duel} login={login} />
          </li>
        ))}
      </ol>
      <h1 className="title">{duel.headline}</h1>
      <p className="lead">rounds won, out of {duel.rounds.length}</p>
      <ul className="rounds">
        {duel.rounds.map(({ label, values, winner }) => (
          <li key={label}>
            <h2>{label}</h2>
            <p>{order.map(({ login, at }) => <span key={login} data-won={winner === at}><span className="sr-only">@{login} </span>{shortNum(values[at])}</span>)}</p>
            <div aria-hidden="true">
              {order.map(({ login, at }) => (values[at] > 0 || values.every((value) => !value)) && <i key={login} data-won={winner === at} style={{ "--part": values[at] || 1 } as CSSProperties} />)}
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}

export default async function VersusPage({ params }: Props) {
  const { names } = await params;
  // Repeats and extra names drop out of the address, and one name on its own is just a story.
  const path = versusPath(names);
  if (path !== `/vs/${names.join("/")}`) redirect(path);

  // Each name is looked up on its own, so one wrong name never hides that the others were right.
  const results = await Promise.all(names.map(look));
  const everyone = results.filter((result) => typeof result !== "string");
  if (everyone.length < results.length) {
    const typed = names.map(readable);
    const missing = typed.filter((_, at) => results[at] === "not-found");
    const fix = results.indexOf("not-found");
    const kind = missing.length ? "not-found" : (results.find((result) => typeof result === "string") as GitHubErrorKind);
    return <Notice kind={kind} missing={missing} typed={{ names: typed, fix: fix < 0 ? undefined : fix }} />;
  }

  const duel = buildDuel(everyone);
  const logins = duel.players.map(({ login }) => login);
  return (
    <main className="versus">
      <Backdrop scene="ripple" palette="lime" />
      <div className="home-link"><HomeButton label="Back to home" /></div>
      <StarLink />
      {logins.length === 2 ? <Pair duel={duel} /> : <Group duel={duel} />}
      <ShareDuel duel={duel} />
      {logins.length < MAX_PLAYERS && <AddRival players={logins} />}
      {logins.length === 2 && (
        <div className="row">
          {logins.map((login) => <GlassButton key={login} href={storyPath(login)}>See @{login}’s year</GlassButton>)}
        </div>
      )}
    </main>
  );
}
