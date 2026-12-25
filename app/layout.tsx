import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { KeyboardTaps } from "@/components/keyboard-taps";
import { SoftLinks } from "@/components/soft-links";
import { SITE } from "@/lib/site";
import "@zakisheriff/liquid-glass/styles.css";
import "./globals.css";
import "./pages.css";
import "./story.css";
import "./blog.css";

const mona = Mona_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-mona", display: "block" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.name,
  applicationName: SITE.name,
  authors: [SITE.maker],
  creator: SITE.maker.name,
  publisher: SITE.maker.name,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { title: SITE.shortName, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { viewportFit: "cover" };

/** Safari can paint before the stylesheets arrive. Until they do, show the dark page and nothing else, for 3 seconds at most. */
const FIRST_PAINT = "html{color-scheme:dark}body{opacity:0;animation:unveil 0s 3s forwards}@keyframes unveil{to{opacity:1}}";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={mona.variable}>
      <head><style dangerouslySetInnerHTML={{ __html: FIRST_PAINT }} /></head>
      <body><SoftLinks /><KeyboardTaps />{children}<Analytics /></body>
    </html>
  );
}
