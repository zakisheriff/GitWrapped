import { Backdrop } from "@/components/backdrop";
import { HeroForms } from "@/components/hero-forms";
import { wrappedYear } from "@/lib/year";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="landing">
      <Backdrop scene="ripple" palette="violet" />
      <h1>Git<br />Wrapped</h1>
      <HeroForms year={wrappedYear()} />
    </main>
  );
}
