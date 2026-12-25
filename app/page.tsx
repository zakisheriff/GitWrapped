import { Backdrop } from "@/components/backdrop";
import { HeroForms } from "@/components/hero-forms";
import { wrappedYear } from "@/lib/year";

export const dynamic = "force-dynamic";

export default function Home() {
  const year = wrappedYear();
  return (
    <main className="landing">
      <Backdrop scene="banner" palette="lime" wordmark={year} />
      <h1 data-wordmark><span>GitHub {year} Wrapped</span></h1>
      <HeroForms year={year} />
    </main>
  );
}
