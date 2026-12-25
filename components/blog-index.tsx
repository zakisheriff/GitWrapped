import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BLOG_POSTS } from "@/lib/blog";
import { INK } from "@/lib/gl/palette";
import { Backdrop } from "./backdrop";

export function BlogIndex() {
  return (
    <main
      className="blog-page"
      style={{ "--ink": INK.violet } as CSSProperties}
    >
      <Backdrop scene="ripple" palette="violet" />

      <nav className="blog-nav" aria-label="Blog navigation">
        <GlassButton href="/" variant="clear" size="sm">
          Git Wrapped by The Atom
        </GlassButton>
        <div className="row">
          <GlassButton href="/demo" variant="clear" size="sm">
            Watch the demo
          </GlassButton>
        </div>
      </nav>

      <header className="blog-header">
        <h1 className="big">Blogs</h1>
      </header>

      <section className="blog-grid" aria-label="Blog posts">
        {BLOG_POSTS.map((post) => {
          const ink = INK[post.palette];
          return (
            <Link
              key={post.slug}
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
                  <h2 className="blog-card-title">{post.title}</h2>
                  <p className="blog-card-sub">{post.subtitle}</p>
                </div>

                <div className="blog-card-foot" style={{ color: ink }}>
                  <span>{post.publishedAt}</span>
                  <span>Read</span>
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
