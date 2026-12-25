import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog-index";

export const metadata: Metadata = {
  title: "Blog — Git Wrapped",
  description:
    "Stories behind Git Wrapped: turning GitHub contributions into chapters, WebGL shaders, Liquid Glass UI, and privacy-first architecture.",
};

export default function BlogPage() {
  return <BlogIndex />;
}
