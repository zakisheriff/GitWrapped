import "server-only";
import { demoYear } from "./demo";
import { fetchYear } from "./github";
import { buildWrapped } from "./stats";
import { wrappedYear } from "./year";

/** Whose year "Watch the demo" plays. */
export const DEMO_LOGIN = "zakisheriff";

const now = () => new Date().toISOString().slice(0, 10);

export async function loadWrapped(login: string) {
  return buildWrapped(await fetchYear(login.toLowerCase(), wrappedYear()), now());
}

/** The demo is a real year. If GitHub cannot be reached, a made-up one stands in so it always plays. */
export async function loadDemo() {
  const year = wrappedYear();
  const today = now();
  const raw = await fetchYear(DEMO_LOGIN, year).catch(() => demoYear(year, today));
  return buildWrapped(raw, today);
}
