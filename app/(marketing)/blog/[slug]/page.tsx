import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/blog";
import { JsonLd } from "@/components/marketing/JsonLd";
import { Markdown } from "@/components/marketing/Markdown";
import { BlogPostCard } from "@/components/marketing/BlogPostCard";
import { getPageText } from "@/lib/page-content";
import { CTASection } from "@/components/marketing/CTASection";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

// Posts come from the admin panel, so render per request: new posts appear
// immediately, and random /blog/<anything> URLs are not written to the cache.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};

  return buildMetadata({
    path: `/blog/${post.slug}`,
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    type: "article",
    publishedTime: post.publishedAt,
    image: post.coverImage,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts, { t, settings }] = await Promise.all([
    getBlogPostBySlug(slug),
    getAllBlogPosts(),
    getPageText(),
  ]);
  if (!post) notFound();

  // Up to three other articles, same category first, to keep readers on the site.
  const related = allPosts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);

  const postUrl = `${siteConfig.url}/blog/${post.slug}`;
  const imageUrl = post.coverImage
    ? new URL(post.coverImage, siteConfig.url).toString()
    : `${siteConfig.url}/opengraph-image`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: [imageUrl],
    datePublished: post.publishedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    author: {
      "@type": "Person",
      name: settings.ownerName,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${siteConfig.url}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <article className="bg-white py-16 sm:py-20">
        <div className="container-page mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink-900/70">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className="hover:text-brand-600">
              Blog
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink-900/70">{post.title}</span>
          </nav>

          <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-brand-600">
            {post.category}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">
            {post.title}
          </h1>
          <time className="mt-3 block text-sm text-ink-900/70" dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>

          {post.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded images have no fixed size
            <img
              src={post.coverImage}
              alt=""
              className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover"
            />
          )}

          <div className="prose prose-neutral mt-10 max-w-none prose-headings:text-ink-950 prose-a:text-brand-600 prose-img:rounded-xl">
            <Markdown>{post.content.join("\n\n")}</Markdown>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-mist-50 py-16 sm:py-20">
          <div className="container-page">
            <h2 className="text-2xl font-bold tracking-tight text-ink-950 sm:text-3xl">
              {t("blog.post.relatedTitle")}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <BlogPostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CTASection title={t("blog.post.ctaTitle")} description={t("blog.post.ctaDescription")} />
    </>
  );
}
