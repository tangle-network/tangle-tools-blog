import { ImageResponse } from "next/og";
import { getPostBySlug, getPostSlugs } from "@/lib/posts";
import { resolveFrontmatterImage } from "@/lib/post-images";
import { OgCard } from "@/lib/og-card";

const SITE_ORIGIN = process.env.SITE_ORIGIN ?? "https://tangle.tools";

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  let title = "Tangle Blog";
  let summary =
    "Technical deep-dives into decentralized infrastructure, blueprint architecture, and verifiable execution.";
  let eyebrow = "Tangle Blog";
  let imageUrl: string | undefined;

  try {
    const post = getPostBySlug(slug);
    title = post.frontmatter.title;
    summary = post.frontmatter.summary;
    eyebrow = post.frontmatter.series ?? "Tangle Blog";

    const coverPath = resolveFrontmatterImage(post.frontmatter);
    if (coverPath && !coverPath.startsWith("http")) {
      imageUrl = `${SITE_ORIGIN}${coverPath}`;
    } else if (coverPath) {
      imageUrl = coverPath;
    }
  } catch {
    // fallback defaults
  }

  return new ImageResponse(
    <OgCard eyebrow={eyebrow} summary={summary} title={title} imageUrl={imageUrl} />,
    {
      width: 1200,
      height: 630,
    }
  );
}
