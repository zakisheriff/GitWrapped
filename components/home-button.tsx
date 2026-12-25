"use client";

import { GlassButton } from "@zakisheriff/liquid-glass";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Back } from "./icons";

/** The round back button. Home is fetched while the page is open, so leaving never has to wait for it. */
export function HomeButton({ label }: { label: string }) {
  const router = useRouter();
  useEffect(() => {
    const fetchHome = () => router.prefetch("/", { kind: "full" });
    fetchHome();
    const timer = setInterval(fetchHome, 4 * 60_000);
    return () => clearInterval(timer);
  }, [router]);
  return <GlassButton href="/" icon={<Back />} aria-label={label} />;
}
