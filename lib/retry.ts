/** What was typed before something went wrong, so nobody has to type it twice. */
export type Typed = { you?: string; friend?: string; /** The field to fix first. */ fix?: "you" | "friend" };

/** Names from an address arrive escaped, and can be anything at all. */
export function readable(name: string) {
  try {
    return decodeURIComponent(name).slice(0, 40);
  } catch {
    return name.slice(0, 40);
  }
}

/** The landing page with the same names still filled in. */
export function retryLink(typed: Typed) {
  const filled = Object.entries(typed).filter(([, value]) => value);
  return filled.length ? `/?${new URLSearchParams(filled)}` : "/";
}

export function readTyped(query: Record<string, string | string[] | undefined>): Typed {
  const text = (value: string | string[] | undefined) => (typeof value === "string" ? value.slice(0, 40) : undefined);
  const fix = query.fix === "you" || query.fix === "friend" ? query.fix : undefined;
  return { you: text(query.you), friend: text(query.friend), fix };
}
