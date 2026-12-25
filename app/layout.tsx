import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { SoftLinks } from "@/components/soft-links";
import { SITE } from "@/lib/site";
import "@zakisheriff/liquid-glass/styles.css";
import "./globals.css";
import "./pages.css";
import "./story.css";
import "./blog.css";

const mona = Mona_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-mona" });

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

export const viewport: Viewport = { themeColor: "#1c1c1d", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={mona.variable}>
      <body><SoftLinks />{children}</body>
    </html>
  );
}
