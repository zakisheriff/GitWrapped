import { MAX_PLAYERS, versusPath } from "./versus";

/** What was typed before something went wrong, so nobody has to type it twice. fix is the first name to correct. */
export type Typed = { names: string[]; fix?: number };

/** Names from an address arrive escaped, and can be anything at all. */
export function readable(name: string) {
  try {
    return decodeURIComponent(name).slice(0, 40);
  } catch {
    return name.slice(0, 40);
  }
}

/** The landing page with the same names still filled in. */
export function retryLink({ names, fix }: Typed) {
  const query = new URLSearchParams(names.filter(Boolean).map((name) => ["name", name]));
  if (fix !== undefined) query.set("fix", String(fix));
  return query.size ? `/?${query}` : "/";
}

/** The same people without one of them. Two leave one, who needs a new rival, so that opens the form with a gap to fill. */
export function withoutLink(names: string[], gone: string) {
  const rest = names.filter((name) => name !== gone);
  return rest.length > 1 ? versusPath(rest) : `/?${new URLSearchParams([["name", rest[0] ?? ""], ["name", ""], ["fix", "1"]])}`;
}

export function readTyped(query: Record<string, string | string[] | undefined>): Typed {
  const names = [query.name ?? []].flat().slice(0, MAX_PLAYERS).map((name) => name.slice(0, 40));
  const fix = Number(query.fix);
  return query.fix && names[fix] !== undefined ? { names, fix } : { names };
}
