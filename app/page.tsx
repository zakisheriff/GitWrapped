import { JsonLd } from "@/components/json-ld";
import { Landing } from "@/components/landing";
import { readTyped } from "@/lib/retry";
import { pageMetadata, SITE, summary } from "@/lib/site";
import { wrappedYear } from "@/lib/year";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  const year = wrappedYear();
  return pageMetadata({ title: `${SITE.name} | Your GitHub ${year} in Review`, description: summary(year), path: "/" });
}

const maker = { "@id": `${SITE.maker.url}/#organization` };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Home({ searchParams }: Props) {
  const typed = readTyped(await searchParams);
  const year = wrappedYear();
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", ...maker, name: SITE.maker.name, url: SITE.maker.url, logo: `${SITE.url}/icon-512.png` },
          { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, alternateName: [SITE.shortName, "GitHub Wrapped"], url: SITE.url, inLanguage: "en", publisher: maker },
          {
            "@type": "WebApplication", "@id": `${SITE.url}/#app`, name: SITE.name, url: SITE.url, description: summary(year), image: `${SITE.url}/og.jpg`,
            applicationCategory: "DeveloperApplication", operatingSystem: "Any", isAccessibleForFree: true,
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD" }, creator: maker,
            featureList: ["GitHub year in review", "Head to Head comparison", "Shareable cards", "Longest streak", "Top languages", "Top repos", "Past years"],
          },
        ],
      }} />
      <Landing year={year} typed={typed} />
    </>
  );
}
