import type { Metadata } from "next";
import { Notice } from "@/components/notice";
import { Story } from "@/components/story";
import { GitHubError } from "@/lib/github";
import { isLogin, loadWrapped } from "@/lib/wrapped";
import { wrappedYear } from "@/lib/year";

type Props = { params: Promise<{ login: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login } = await params;
  return isLogin(login) ? { title: `@${login}’s ${wrappedYear()} Git Wrapped` } : {};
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
