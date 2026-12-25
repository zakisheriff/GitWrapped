import { GlassButton } from "@zakisheriff/liquid-glass";
import { Backdrop } from "@/components/backdrop";
import { StartForm } from "@/components/start-form";
import { VersusForm } from "@/components/versus-form";
import { wrappedYear } from "@/lib/year";

export const dynamic = "force-dynamic";

export default function Home() {
  const year = wrappedYear();
  return (
    <main className="landing">
      <Backdrop scene="ripple" palette="violet" />
      <section className="hero">
        <h1>Git<br />Wrapped</h1>
        <p className="lead">Your {year} on GitHub, played back to you. The streaks, the all-nighters, the repo you swore you’d finish.</p>
        <StartForm />
        <GlassButton href="/demo" variant="clear">Watch the demo</GlassButton>
      </section>
      <section className="head-to-head">
        <div>
          <h2 className="title small">Head to head</h2>
          <p>Put your {year} next to a friend’s. Commits, streaks, active days and stars.</p>
        </div>
        <VersusForm />
      </section>
    </main>
  );
}
