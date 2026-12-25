import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import { Backdrop } from "@/components/backdrop";
import { JsonLd } from "@/components/json-ld";
import { answers } from "@/lib/answers";
import { pageMetadata, SITE } from "@/lib/site";
import { wrappedYear } from "@/lib/year";

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: `About ${SITE.name}: How Your GitHub Wrapped Works`,
  description: "How to get your GitHub Wrapped, what it shows, where the numbers come from and what happens with private repos.",
  path: "/about",
});

export default function AboutPage() {
  const list = answers(wrappedYear());
  return (
    <main className="versus about">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage", "@id": `${SITE.url}/about#faq`, url: `${SITE.url}/about`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        mainEntity: list.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
      }} />
      <Backdrop scene="ripple" palette="violet" />
      <h1 className="title">{SITE.name}</h1>
      <GlassCard padding="8px 24px" className="table-card">
        {list.map(([question, answer]) => <section key={question}><h2>{question}</h2><p>{answer}</p></section>)}
      </GlassCard>
      <div className="row">
        <GlassButton href="/" variant="filled" tint="#fff" className="light">Unwrap your year</GlassButton>
        <GlassButton href="/demo">Watch the demo</GlassButton>
      </div>
    </main>
  );
}
