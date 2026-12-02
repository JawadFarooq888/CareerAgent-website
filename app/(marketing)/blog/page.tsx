import { buildMetadata, pageSeo } from "@/lib/seo";
import { PageHero } from "@/components/marketing/PageHero";
import { BlogPostCard } from "@/components/marketing/BlogPostCard";
import { getAllBlogPosts } from "@/lib/blog";
import { getPageText } from "@/lib/page-content";

export const metadata = buildMetadata(pageSeo.blog);

// Refreshed on demand when a post changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default async function BlogPage() {
  const [posts, { t }] = await Promise.all([getAllBlogPosts(), getPageText()]);

  return (
    <>
      <PageHero
        eyebrow={t("blog.hero.eyebrow")}
        title={t("blog.hero.title")}
        description={t("blog.hero.description")}
      />

      <section className="bg-white py-20 sm:py-28">
        {/* Keeps the heading order h1 → h2 → h3 for screen readers and search engines. */}
        <h2 className="sr-only">All articles</h2>
        <div className="container-page grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogPostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </>
  );
}
