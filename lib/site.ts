import type { Metadata } from "next";

export const SITE = {
  name: "Git Wrapped by The Atom",
  shortName: "Git Wrapped",
  url: "https://gitwrapped.theatom.lk",
  repository: "https://github.com/zakisheriff/GitWrapped",
  maker: { name: "The Atom", url: "https://theatom.lk" },
};

export const summary = (year: number) =>
  `See your ${year} on GitHub as a story: commits, streaks, top languages and top repos, with cards to share. Free, no login. Just type a username.`;

type Page = { title: string; description: string; path: string; index?: boolean };

/** Every page says the same things in the same places: title, canonical, and social card. */
export function pageMetadata({ title, description, path, index = true }: Page): Metadata {
  const image = { url: "/og.jpg", width: 1200, height: 630, alt: SITE.name };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } : { index: false, follow: true },
    openGraph: { type: "website", locale: "en_US", siteName: SITE.name, title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
