"use client";

import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import Link from "next/link";
import { startTransition, useState, ViewTransition, type CSSProperties } from "react";
import { BLOG_CATEGORIES, BLOG_POSTS, type BlogCategory } from "@/lib/blog";
import { INK } from "@/lib/gl/palette";
import { Backdrop } from "./backdrop";

export function BlogIndex() {
  const [category, setCategory] = useState<"All" | BlogCategory>("All");

  const posts =
    category === "All"
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === category);

  const activePalette =
    category === "Design"
      ? "coral"
      : category === "Engineering"
        ? "lime"
        : category === "Culture"
          ? "coral"
          : "violet";

  return (
    <main
      className="blog-page"
      style={{ "--ink": INK[activePalette] } as CSSProperties}
    >
      <Backdrop scene="ripple" palette={activePalette} />

      <nav className="blog-nav" aria-label="Blog navigation">
        <GlassButton href="/" variant="clear" size="sm">
          ← Git Wrapped
        </GlassButton>
        <div className="row">
          <GlassButton href="/demo" variant="clear" size="sm">
            Watch the demo
          </GlassButton>
        </div>
      </nav>

      <header className="blog-header">
        <span className="blog-pill">Field Notes · {BLOG_POSTS.length} Stories</span>
        <h1 className="big">Stories Behind the Replay</h1>
        <p className="note">
          Essays on turning GitHub contribution graphs into chapters, WebGL
          shaders, Liquid Glass controls, and privacy-first developer tools.
        </p>

        <div className="blog-filters" role="group" aria-label="Filter by topic">
          {BLOG_CATEGORIES.map((item) => (
            <GlassButton
              key={item}
              size="sm"
              variant={category === item ? "tinted-filled" : "clear"}
              tint={INK[activePalette]}
              onClick={() => startTransition(() => setCategory(item))}
            >
              {item}
            </GlassButton>
          ))}
        </div>
      </header>

      <section className="blog-grid" aria-label="Blog posts">
        {posts.map((post) => {
          const ink = INK[post.palette];
          return (
            <ViewTransition key={post.slug} name={`post-${post.slug}`} share="morph" update="morph" enter="card" exit="card" default="none">
            <Link
              href={`/blog/${post.slug}`}
              className="blog-card-link"
              style={{ "--ink": ink } as CSSProperties}
            >
              <GlassCard
                className="blog-card"
                padding="22px"
                radius="28px"
              >
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  <div className="blog-card-meta" style={{ color: ink }}>
                    <span className="blog-pill">{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="blog-card-title">{post.title}</h2>
                  <p className="blog-card-sub">{post.subtitle}</p>
                </div>

                <div className="blog-card-foot" style={{ color: ink }}>
                  <span>{post.publishedAt}</span>
                  <span>Read →</span>
                </div>
              </GlassCard>
            </Link>
            </ViewTransition>
          );
        })}
      </section>
    </main>
  );
}
