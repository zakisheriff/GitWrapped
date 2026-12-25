import "server-only";
import { demoYear } from "./demo";
import { fetchYear } from "./github";
import { buildWrapped } from "./stats";
import { wrappedYear } from "./year";

/** Whose year "Watch the demo" plays. */
export const DEMO_LOGIN = "zakisheriff";

export const isLogin = (value: string) => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(value);

export async function loadWrapped(login: string) {
  const year = wrappedYear();
  const today = new Date().toISOString().slice(0, 10);
  if (login !== "demo") return buildWrapped(await fetchYear(login.toLowerCase(), year), today);
  // The demo is a real year. If GitHub cannot be reached, a made-up one stands in so it always plays.
  const raw = await fetchYear(DEMO_LOGIN, year).catch(() => demoYear(year, today));
  return buildWrapped(raw, today);
}
