import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import { StartForm } from "@/components/start-form";
import { wrappedYear } from "@/lib/year";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="landing">
      <Backdrop scene="ripple" palette="violet" />
      <h1>Git<br />Wrapped</h1>
      <p className="lead">Your {wrappedYear()} on GitHub, played back to you. The streaks, the all-nighters, the repo you swore you’d finish.</p>
      <StartForm />
      <Link className="quiet" href="/demo">Watch the demo</Link>
      <footer>Public data only. Not affiliated with GitHub or Spotify.</footer>
    </main>
  );
}
