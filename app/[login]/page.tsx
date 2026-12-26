import type { Metadata } from "next";
import { Notice } from "@/components/notice";
import { Story } from "@/components/story";
import { GitHubError } from "@/lib/github";
import { isLogin, loginFrom, storyPath } from "@/lib/login";
import { readable } from "@/lib/retry";
import { pageMetadata, SITE } from "@/lib/site";
import { DEMO_LOGIN, loadDemo, loadWrapped } from "@/lib/wrapped";
import { wrappedYear } from "@/lib/year";

type Props = { params: Promise<{ login: string }> };

export const dynamic = "force-dynamic";

/** /demo plays the demo. Someone who is really called demo is at /@demo. */
async function readAddress({ params }: Props) {
  const segment = (await params).login;
  return { login: loginFrom(segment), isDemo: segment === "demo" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { login, isDemo } = await readAddress(props);
  if (!isLogin(login)) return { title: SITE.name, robots: { index: false } };
  const year = wrappedYear();
  if (isDemo) {
    return pageMetadata({ title: `Demo | ${SITE.name}`, description: `Watch @${DEMO_LOGIN}’s ${year} on GitHub as a story, then unwrap your own.`, path: "/demo" });
  }
  // People did not ask to be in search results, so their pages stay out. Shared links still get a card.
  return pageMetadata({ title: `@${login}’s ${year} ${SITE.name}`, description: `Watch @${login}’s ${year} on GitHub as a story, then unwrap your own.`, path: storyPath(login), index: false });
}

export default async function StoryPage(props: Props) {
  const { login, isDemo } = await readAddress(props);
  const name = readable(login);
  const typed = { names: isDemo ? [] : [name] };
  if (!isLogin(login)) return <Notice kind="not-found" typed={typed} missing={[name]} />;
  const result = await (isDemo ? loadDemo() : loadWrapped(login)).catch((error: unknown) => {
    if (error instanceof GitHubError) return error.kind;
    throw error;
  });
  if (typeof result === "string") return <Notice kind={result} typed={typed} missing={[name]} />;
  if (result.total === 0) return <Notice kind="quiet" typed={typed} />;
  return <Story wrapped={result} />;
}
