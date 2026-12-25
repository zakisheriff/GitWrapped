import { answers } from "@/lib/answers";
import { BLOG_POSTS } from "@/lib/blog";
import { SITE, summary } from "@/lib/site";
import { wrappedYear } from "@/lib/year";

export const revalidate = 86400;

/** A plain-text guide to the site for AI assistants. See llmstxt.org. */
export function GET() {
  const year = wrappedYear();
  const text = `# ${SITE.name}

> ${summary(year)}

## Pages

- [Home](${SITE.url}): Enter one username, or two for Head to Head
- [About](${SITE.url}/about): Questions and answers
- [Demo](${SITE.url}/demo): A full story, using a real GitHub year
- ${SITE.url}/{username}: The ${year} story for any public GitHub user
- ${SITE.url}/vs/{username}/{username}: Two to six users compared

## Questions and answers

${answers(year).map(([question, answer]) => `### ${question}\n\n${answer}`).join("\n\n")}

## Blog

${BLOG_POSTS.map((post) => `- [${post.title}](${SITE.url}/blog/${post.slug}): ${post.subtitle}`).join("\n")}

Made by [${SITE.maker.name}](${SITE.maker.url}).
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
