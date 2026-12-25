import "server-only";
import { demoYear } from "./demo";
import { fetchYear } from "./github";
import { buildWrapped } from "./stats";
import { wrappedYear } from "./year";

export const isLogin = (value: string) => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(value);

export async function loadWrapped(login: string) {
  const year = wrappedYear();
  const today = new Date().toISOString().slice(0, 10);
  const raw = login === "demo" ? demoYear(year, today) : await fetchYear(login.toLowerCase(), year);
  return buildWrapped(raw, today);
}
