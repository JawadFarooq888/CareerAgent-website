import { existsSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPrismaMock } from "../helpers/mocks";

const prisma = vi.hoisted(() => ({ current: null as unknown as ReturnType<typeof createPrismaMock> }));
vi.mock("@/lib/prisma", () => ({
  get prisma() {
    return prisma.current;
  },
}));

const { getAllBlogPosts, getBlogPostBySlug, splitParagraphs, staticBlogPosts } = await import(
  "@/lib/blog"
);
const { getPricingPackages, getTestimonials } = await import("@/lib/site-data");
const { companyLinks, footerLinks, navLinks, siteConfig } = await import("@/lib/site-config");
const { pricingPackages, services, testimonials } = await import("@/lib/placeholder-data");
const { default: sitemap } = await import("@/app/sitemap");
const { default: robots } = await import("@/app/robots");

const marketingDir = path.resolve(__dirname, "../../app/(marketing)");
const pageExists = (href: string) =>
  existsSync(path.join(marketingDir, href === "/" ? "" : href, "page.tsx"));

const dbDown = () => Promise.reject(new Error("ECONNREFUSED"));

const row = (over: Record<string, unknown> = {}) => ({
  id: "1",
  slug: "db-post",
  title: "From the database",
  excerpt: "An excerpt from the DB.",
  content: "First paragraph.\n\nSecond paragraph.",
  category: "Resume Tips",
  published: true,
  publishedAt: new Date("2026-10-01T12:00:00Z"),
  createdAt: new Date("2026-09-30T12:00:00Z"),
  seoTitle: null,
  seoDescription: "",
  ...over,
});

beforeEach(() => {
  prisma.current = createPrismaMock();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("built-in blog posts (seed + fallback data)", () => {
  it("have unique, URL-safe slugs", () => {
    const slugs = staticBlogPosts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it("have valid dates, titles, excerpts and content", () => {
    for (const post of staticBlogPosts) {
      expect(Number.isNaN(new Date(post.publishedAt).getTime())).toBe(false);
      expect(post.title.length).toBeGreaterThan(5);
      expect(post.excerpt.length).toBeGreaterThan(20);
      expect(post.content.length).toBeGreaterThan(0);
    }
  });

  it("survive the seed round trip (join, then split into paragraphs)", () => {
    for (const post of staticBlogPosts) {
      expect(splitParagraphs(post.content.join("\n\n"))).toEqual(post.content);
    }
  });
});

describe("splitParagraphs", () => {
  it("splits on blank lines, handles Windows line endings and trims", () => {
    expect(splitParagraphs("  One\r\n\r\nTwo\n\n\n  Three  \n")).toEqual(["One", "Two", "Three"]);
  });

  it("keeps single line breaks inside a paragraph", () => {
    expect(splitParagraphs("Line a\nLine b")).toEqual(["Line a\nLine b"]);
  });
});

describe("getAllBlogPosts", () => {
  it("reads published posts from the database", async () => {
    prisma.current.blogPost.findMany.mockResolvedValue([row()]);

    const posts = await getAllBlogPosts();

    expect(prisma.current.blogPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { published: true } })
    );
    expect(posts).toEqual([
      {
        slug: "db-post",
        title: "From the database",
        excerpt: "An excerpt from the DB.",
        content: ["First paragraph.", "Second paragraph."],
        category: "Resume Tips",
        publishedAt: "2026-10-01",
        seoTitle: undefined,
        seoDescription: undefined,
      },
    ]);
  });

  it("shows nothing (not the built-in posts) when the admin has deleted every post", async () => {
    prisma.current.blogPost.findMany.mockResolvedValue([]);
    expect(await getAllBlogPosts()).toEqual([]);
  });

  it("falls back to the built-in posts, newest first, if the database is down", async () => {
    prisma.current.blogPost.findMany.mockImplementation(dbDown);

    const posts = await getAllBlogPosts();
    const times = posts.map((p) => new Date(p.publishedAt).getTime());

    expect(posts).toHaveLength(staticBlogPosts.length);
    expect([...times].sort((a, b) => b - a)).toEqual(times);
  });
});

describe("getBlogPostBySlug", () => {
  it("returns a published post", async () => {
    prisma.current.blogPost.findUnique.mockResolvedValue(row());
    expect((await getBlogPostBySlug("db-post"))?.title).toBe("From the database");
  });

  it("hides unpublished drafts", async () => {
    prisma.current.blogPost.findUnique.mockResolvedValue(row({ published: false }));
    expect(await getBlogPostBySlug("db-post")).toBeUndefined();
  });

  it.each(["../../etc/passwd", "<script>", "UPPER", "a b", ""])(
    "rejects malformed slug %j without querying the database",
    async (slug) => {
      expect(await getBlogPostBySlug(slug)).toBeUndefined();
      expect(prisma.current.blogPost.findUnique).not.toHaveBeenCalled();
    }
  );

  it("falls back to the built-in post if the database is down", async () => {
    prisma.current.blogPost.findUnique.mockImplementation(dbDown);
    const slug = staticBlogPosts[0].slug;
    expect((await getBlogPostBySlug(slug))?.slug).toBe(slug);
  });
});

describe("getPricingPackages", () => {
  it("reads published packages in sort order", async () => {
    prisma.current.pricingPackage.findMany.mockResolvedValue([
      {
        id: "p1",
        name: "Pro",
        price: "$99",
        billingNote: null,
        description: null,
        features: ["A"],
        highlighted: true,
        ctaText: "Go",
        order: 0,
        paddlePriceId: "pri_1",
        published: true,
      },
    ]);

    const pkgs = await getPricingPackages();

    expect(prisma.current.pricingPackage.findMany).toHaveBeenCalledWith({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    expect(pkgs[0]).toMatchObject({ name: "Pro", paddlePriceId: "pri_1", highlighted: true });
  });

  it("falls back to the built-in packages if the database is down", async () => {
    prisma.current.pricingPackage.findMany.mockImplementation(dbDown);
    expect((await getPricingPackages()).map((p) => p.name)).toEqual(
      pricingPackages.map((p) => p.name)
    );
  });
});

describe("getTestimonials", () => {
  it("turns missing role and company into empty strings", async () => {
    prisma.current.testimonial.findMany.mockResolvedValue([
      { id: "t", name: "Sam", role: null, company: null, quote: "Great.", rating: 5 },
    ]);
    expect(await getTestimonials()).toEqual([
      { name: "Sam", role: "", company: "", quote: "Great.", rating: 5 },
    ]);
  });

  it("falls back to the built-in testimonials if the database is down", async () => {
    prisma.current.testimonial.findMany.mockImplementation(dbDown);
    expect(await getTestimonials()).toHaveLength(testimonials.length);
  });
});

describe("navigation", () => {
  it.each([...navLinks, ...companyLinks, ...footerLinks].map((l) => [l.href]))(
    "%s points at a real page",
    (href) => {
      expect(pageExists(href)).toBe(true);
    }
  );

  it("service anchors are unique", () => {
    const slugs = services.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("sitemap", () => {
  it("lists static pages and database posts on the production domain, never admin", async () => {
    prisma.current.blogPost.findMany.mockResolvedValue([row()]);
    const urls = (await sitemap()).map((e) => e.url);

    expect(urls).toContain(`${siteConfig.url}/blog/db-post`);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) {
      expect(url.startsWith(siteConfig.url)).toBe(true);
      const route = url.slice(siteConfig.url.length) || "/";
      expect(route.startsWith("/admin")).toBe(false);
      if (!route.startsWith("/blog/")) expect(pageExists(route)).toBe(true);
    }
  });
});

describe("robots", () => {
  it("blocks /admin and points at the sitemap", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    expect(rules[0].disallow).toContain("/admin");
    expect(r.sitemap).toBe(`${siteConfig.url}/sitemap.xml`);
  });
});

describe("legal config", () => {
  it("refund window meets Paddle's 14–90 day rule", () => {
    expect(siteConfig.legal.refundWindowDays).toBeGreaterThanOrEqual(14);
    expect(siteConfig.legal.refundWindowDays).toBeLessThanOrEqual(90);
  });
});
