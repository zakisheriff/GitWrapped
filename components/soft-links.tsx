"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The page a plain link inside the site points at, or null if the browser should handle it. */
function inside(event: Event) {
  const link = (event.target as Element | null)?.closest?.("a");
  if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin) return null;
  if (link.pathname === location.pathname && link.hash) return null;
  return link.pathname + link.search + link.hash;
}

/** Glass buttons are plain links. This opens them without a reload, so the pages can animate. */
export function SoftLinks() {
  const router = useRouter();
  useEffect(() => {
    const onOver = (event: Event) => {
      const to = inside(event);
      if (to) router.prefetch(to);
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const to = inside(event);
      if (!to) return;
      event.preventDefault();
      router.push(to);
    };
    addEventListener("pointerover", onOver, { passive: true });
    addEventListener("click", onClick);
    return () => {
      removeEventListener("pointerover", onOver);
      removeEventListener("click", onClick);
    };
  }, [router]);
  return null;
}
