import { GlassButton, GlassCard } from "@zakisheriff/liquid-glass";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import { Backdrop } from "@/components/backdrop";
import { JsonLd } from "@/components/json-ld";
import { BLOG_POSTS, getAdjacentPosts, getBlogPost } from "@/lib/blog";
import { INK } from "@/lib/gl/palette";
import { pageMetadata, SITE } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: `Not found | ${SITE.name}`, robots: { index: false } };
  return pageMetadata({ title: `${post.title} | ${SITE.name}`, description: post.subtitle, path: `/blog/${slug}` });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const { prev, next } = getAdjacentPosts(slug);
  const ink = INK[post.palette];

  return (
    <main className="blog-page" style={{ "--ink": ink } as CSSProperties}>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.subtitle, articleSection: post.category,
        datePublished: post.publishedAt, image: `${SITE.url}/og.jpg`, mainEntityOfPage: `${SITE.url}/blog/${slug}`, inLanguage: "en",
        author: { "@type": "Organization", ...SITE.maker }, publisher: { "@type": "Organization", ...SITE.maker }, isPartOf: { "@id": `${SITE.url}/#website` },
      }} />
      <Backdrop scene={post.scene} palette={post.palette} />

      <nav className="blog-nav" aria-label="Article navigation">
        <GlassButton href="/blog" variant="clear" size="sm">
          ← All Posts
        </GlassButton>
        <div className="row">
          <GlassButton href="/" variant="clear" size="sm">
            Unwrap Yours
          </GlassButton>
          <GlassButton href="/demo" variant="clear" size="sm">
            Demo
          </GlassButton>
        </div>
      </nav>

      <ViewTransition name={`post-${slug}`} share="morph" default="none">
      <article className="blog-article-wrap">
        <GlassCard
          className="blog-article-card"
          padding="32px"
          radius="28px"
        >
          <header className="blog-article-hero">
            <div className="blog-article-meta" style={{ color: ink }}>
              <span className="blog-pill">{post.category}</span>
              <span>{post.publishedAt}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>
            <h1 className="title">{post.title}</h1>
            <p className="blog-article-subtitle">{post.subtitle}</p>
          </header>

          {post.sections.map((section) => (
            <section key={section.heading} className="blog-section">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              {section.callout && (
                <blockquote className="blog-callout">{section.callout}</blockquote>
              )}
            </section>
          ))}
        </GlassCard>
      </article>
      </ViewTransition>

      <nav className="blog-pager" aria-label="More posts">
        {prev ? (
          <Link
            href={`/blog/${prev.slug}`}
            className="blog-pager-link"
            style={{ "--ink": INK[prev.palette] } as CSSProperties}
          >
            <GlassCard
              className="blog-pager-card"
              padding="18px"
              radius="22px"
            >
              <span className="blog-pager-label" style={{ color: INK[prev.palette] }}>
                ← Previous
              </span>
              <span className="blog-pager-title">{prev.title}</span>
            </GlassCard>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={`/blog/${next.slug}`}
            className="blog-pager-link"
            style={{ "--ink": INK[next.palette] } as CSSProperties}
          >
            <GlassCard
              className="blog-pager-card"
              padding="18px"
              radius="22px"
            >
              <span className="blog-pager-label" style={{ color: INK[next.palette] }}>
                Next →
              </span>
              <span className="blog-pager-title">{next.title}</span>
            </GlassCard>
          </Link>
        ) : (
          <div />
        )}
      </nav>
    </main>
  );
}
