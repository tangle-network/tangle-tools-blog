import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { PostCard } from "@/components/post-card";

export const metadata = {
  title: "Draft Previews",
  robots: { index: false, follow: false },
};

export default function DraftsPage() {
  const allPosts = getAllPosts(true); // include drafts
  const drafts = allPosts.filter((post) => post.frontmatter.draft);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <section className="mb-8 rounded-3xl border-2 border-amber-500/30 bg-amber-500/5 px-6 py-7 sm:px-8">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400">
            🔒 Internal Only
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--text-strong)] sm:text-[2.4rem]">
            Draft Previews
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[color:var(--text-body)]">
            {drafts.length} draft{drafts.length !== 1 ? "s" : ""} pending review.
            These are not visible on the public blog.
          </p>
        </div>
      </section>

      {drafts.length === 0 ? (
        <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--bg-card)] p-8 text-center">
          <p className="text-[color:var(--text-muted)]">No drafts pending.</p>
          <Link
            href="/blog"
            className="mt-4 inline-block text-sm font-medium text-[color:var(--color-brand-strong)] hover:underline"
          >
            ← Back to published posts
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {drafts.map((post) => (
            <Link
              key={post.frontmatter.slug}
              href={`/preview/${post.frontmatter.slug}`}
              className="block"
            >
              <div className="relative">
                <PostCard post={post} />
                <div className="absolute right-3 top-3 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                  DRAFT
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
