import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllBlogPosts } from "@/lib/blog";
import { getPageText } from "@/lib/page-content";
import { BlogPostCard } from "@/components/marketing/BlogPostCard";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export async function BlogPreview() {
  const [all, { t }] = await Promise.all([getAllBlogPosts(), getPageText()]);
  const posts = all.slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow={t("home.blog.eyebrow")}
          title={t("home.blog.title")}
          description={t("home.blog.description")}
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogPostCard key={post.slug} post={post} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            {t("home.blog.link")} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
