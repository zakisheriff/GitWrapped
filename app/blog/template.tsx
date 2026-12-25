import { ViewTransition, type ReactNode } from "react";

/** Remounts on every page change, which is what lets one page grow out of the last. */
export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none">{children}</ViewTransition>;
}
