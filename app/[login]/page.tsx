import type { Metadata } from "next";
import { Notice } from "@/components/notice";
import { Story } from "@/components/story";
import { GitHubError } from "@/lib/github";
import { pageMetadata, SITE } from "@/lib/site";
import { DEMO_LOGIN, isLogin, loadWrapped } from "@/lib/wrapped";
import { wrappedYear } from "@/lib/year";

type Props = { params: Promise<{ login: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login } = await params;
  if (!isLogin(login)) return { title: SITE.name, robots: { index: false } };
  const year = wrappedYear();
  if (login === "demo") {
    return pageMetadata({ title: `Demo | ${SITE.name}`, description: `Watch @${DEMO_LOGIN}’s ${year} on GitHub as a story, then unwrap your own.`, path: "/demo" });
  }
  // People did not ask to be in search results, so their pages stay out. Shared links still get a card.
  return pageMetadata({ title: `@${login}’s ${year} ${SITE.name}`, description: `Watch @${login}’s ${year} on GitHub as a story, then unwrap your own.`, path: `/${login}`, index: false });
}

export default async function StoryPage({ params }: Props) {
  const { login } = await params;
  if (!isLogin(login)) return <Notice kind="not-found" />;
  const result = await loadWrapped(login).catch((error: unknown) => {
    if (error instanceof GitHubError) return error.kind;
    throw error;
  });
  if (typeof result === "string") return <Notice kind={result} />;
  if (result.total === 0) return <Notice kind="quiet" />;
  return <Story wrapped={result} />;
}
