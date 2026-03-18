import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";

const contentDirectory = path.join(process.cwd(), "content");

export interface PostFrontmatter {
  title: string;
  slug: string;
  summary: string;
  date: string;
  author: string;
  tags: string[];
  series?: string;
  seriesOrder?: number;
  coverImage?: string;
  heroImage?: string;
  image?: string;
  thumbnail?: string;
  imageAlt?: string;
  draft?: boolean;
}

// Check if we're in preview mode (via query param or env)
const isPreviewMode = () => {
  // In static build, always filter drafts unless SHOW_DRAFTS is set
  return process.env.SHOW_DRAFTS === "true";
};

export interface Post {
  frontmatter: PostFrontmatter;
  content: string;
  readingTime: string;
}

export function getPostSlugs(): string[] {
  return fs
    .readdirSync(contentDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

export function getPostBySlug(slug: string): Post {
  const filePath = path.join(contentDirectory, `${slug}.mdx`);
  const fileContents = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(fileContents);
  const stats = readingTime(content);

  return {
    frontmatter: data as PostFrontmatter,
    content,
    readingTime: stats.text,
  };
}

export function getAllPosts(includeDrafts = false): Post[] {
  const slugs = getPostSlugs();
  const showDrafts = includeDrafts || isPreviewMode();
  
  return slugs
    .map((slug) => getPostBySlug(slug))
    .filter((post) => showDrafts || !post.frontmatter.draft)
    .sort(
      (a, b) =>
        new Date(b.frontmatter.date).getTime() -
        new Date(a.frontmatter.date).getTime()
    );
}

export function getPostsInSeries(series: string): Post[] {
  return getAllPosts()
    .filter((post) => post.frontmatter.series === series)
    .sort(
      (a, b) =>
        (a.frontmatter.seriesOrder ?? 0) - (b.frontmatter.seriesOrder ?? 0)
    );
}

export function getAdjacentSeriesPosts(
  series: string,
  currentOrder: number
): { prev: Post | null; next: Post | null } {
  const seriesPosts = getPostsInSeries(series);
  const currentIndex = seriesPosts.findIndex(
    (p) => p.frontmatter.seriesOrder === currentOrder
  );

  return {
    prev: currentIndex > 0 ? seriesPosts[currentIndex - 1] : null,
    next:
      currentIndex < seriesPosts.length - 1
        ? seriesPosts[currentIndex + 1]
        : null,
  };
}

export function getAllTags(): string[] {
  const posts = getAllPosts();
  const tags = new Set<string>();
  posts.forEach((post) => post.frontmatter.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags).sort();
}
