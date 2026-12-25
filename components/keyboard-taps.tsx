"use client";

import { useEffect } from "react";

const typing = () => document.activeElement instanceof HTMLInputElement && document.activeElement.type !== "checkbox";

/**
 * On iPhones the glass buttons give a tiny buzz by clicking a hidden switch as the finger lands.
 * With the keyboard open that switch takes the focus, the keyboard closes, the page slides down,
 * and the tap no longer lands on the button. So while someone is typing, skip the buzz.
 */
export function KeyboardTaps() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.isTrusted || !typing()) return;
      const label = (event.target as Element).closest?.('label[aria-hidden="true"]');
      if (!label?.querySelector("input[switch]")) return;
      event.preventDefault();
      event.stopPropagation();
    };
    addEventListener("click", onClick, true);
    return () => removeEventListener("click", onClick, true);
  }, []);
  return null;
}
