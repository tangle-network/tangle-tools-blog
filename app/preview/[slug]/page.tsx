import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPostBySlug, getAllPosts, getAdjacentSeriesPosts } from "@/lib/posts";
import { renderMDX, extractHeadings } from "@/lib/mdx";
import { PostHeader } from "@/components/post-header";
import { PostFooter } from "@/components/post-footer";
import { TableOfContents } from "@/components/toc";
import { ShareButtons } from "@/components/share-buttons";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  // Generate preview pages for ALL posts (drafts accessible via /preview/slug)
  const allPosts = getAllPosts(true); // include drafts
  return allPosts.map((post) => ({ slug: post.frontmatter.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = getPostBySlug(slug);
    return {
      title: `[PREVIEW] ${post.frontmatter.title}`,
      description: post.frontmatter.summary,
      robots: { index: false, follow: false },
    };
  } catch {
    return {};
  }
}

export default async function PreviewPage({ params }: PageProps) {
  const { slug } = await params;

  let post;
  try {
    post = getPostBySlug(slug);
  } catch {
    notFound();
  }

  const { frontmatter, content, readingTime } = post;
  const headings = extractHeadings(content);
  const { content: mdxContent } = await renderMDX(content);

  const seriesNav =
    frontmatter.series && frontmatter.seriesOrder
      ? getAdjacentSeriesPosts(frontmatter.series, frontmatter.seriesOrder)
      : { prev: null, next: null };

  return (
    <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      {/* Preview Banner */}
      <div className="mb-6 rounded-xl border-2 border-amber-500/50 bg-amber-500/10 px-4 py-3">
        <p className="text-center text-sm font-semibold text-amber-600 dark:text-amber-400">
          🔒 DRAFT PREVIEW — This post is not published
        </p>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-10">
        <div className="min-w-0">
          <PostHeader frontmatter={frontmatter} readingTime={readingTime} />
          <div className="surface-card rounded-2xl p-6 sm:p-8">
            <div className="prose max-w-none">{mdxContent}</div>
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-[color:var(--border-subtle)] pt-6">
            <ShareButtons title={frontmatter.title} slug={frontmatter.slug} />
          </div>
          <PostFooter
            prev={seriesNav.prev}
            next={seriesNav.next}
            series={frontmatter.series}
          />
        </div>
        <TableOfContents headings={headings} />
      </div>
    </article>
  );
}
