import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { BlogPostCard } from "@/components/marketing/BlogPostCard";
import { getAllBlogPosts } from "@/lib/blog";
import { getPageText } from "@/lib/page-content";

export const metadata: Metadata = {
  title: "Blog",
  description: "Practical job search advice: resume tips, LinkedIn optimization, interview preparation, salary negotiation, and more.",
  alternates: {
    canonical: "/blog",
  },
};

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
        <div className="container-page grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogPostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </>
  );
}
