import "server-only";
import { execFile } from "node:child_process";

let fromCli: Promise<string | undefined> | undefined;

/** Asks the GitHub CLI for the login already on this computer. The token stays in memory. */
const askCli = () =>
  new Promise<string | undefined>((resolve) => {
    execFile("gh", ["auth", "token"], { timeout: 5000 }, (error, stdout) => resolve(error ? undefined : stdout.trim() || undefined));
  });

/** GITHUB_TOKEN always wins. The CLI is only a shortcut for `npm run dev`, never for a deployed site. */
export async function githubToken(): Promise<string | undefined> {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.NODE_ENV !== "development") return undefined;
  const token = await (fromCli ??= askCli());
  if (!token) fromCli = undefined;
  return token;
}
