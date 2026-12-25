import { BlogIndex } from "@/components/blog-index";
import { pageMetadata, SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: `Blog | ${SITE.name}`,
  path: "/blog",
  description:
    "Stories behind Git Wrapped: turning GitHub contributions into chapters, WebGL shaders, Liquid Glass UI, and privacy-first architecture.",
});

export default function BlogPage() {
  return <BlogIndex />;
}
