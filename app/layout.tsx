import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "@zakisheriff/liquid-glass/styles.css";
import "./globals.css";
import "./pages.css";
import "./story.css";

const mona = Mona_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-mona" });

export const metadata: Metadata = {
  title: "Git Wrapped",
  description: "Your year on GitHub, told back to you.",
};

export const viewport: Viewport = { themeColor: "#1c1c1d", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={mona.variable}>
      <body>{children}</body>
    </html>
  );
}
