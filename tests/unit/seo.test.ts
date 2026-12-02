import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MAX_DESCRIPTION,
  MAX_TITLE,
  TITLE_SUFFIX,
  buildMetadata,
  clip,
  fullTitle,
  homeSeo,
  pageSeo,
} from "@/lib/seo";

const pages = Object.entries(pageSeo);
const marketingDir = path.resolve(__dirname, "../../app/(marketing)");

describe("fixed page SEO text", () => {
  it.each(pages)("%s: title fits in search results (≤ 60 characters with the brand)", (_key, seo) => {
    expect(fullTitle(seo.title).text.length).toBeLessThanOrEqual(MAX_TITLE);
  });

  it.each(pages)("%s: title says something useful (not just a one-word label)", (_key, seo) => {
    expect(fullTitle(seo.title).text.length).toBeGreaterThanOrEqual(25);
  });

  it.each(pages)("%s: description is 70–160 characters", (_key, seo) => {
    expect(seo.description.length).toBeGreaterThanOrEqual(70);
    expect(seo.description.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
  });

  it.each(pages)("%s: path points at a real page", (_key, seo) => {
    expect(seo.path.startsWith("/")).toBe(true);
    expect(existsSync(path.join(marketingDir, seo.path, "page.tsx"))).toBe(true);
  });

  it("no two pages share a title, description or path", () => {
    for (const field of ["title", "description", "path"] as const) {
      const values = pages.map(([, s]) => s[field]);
      expect(new Set(values).size, field).toBe(values.length);
    }
  });

  it("covers every public page that has its own address", () => {
    const covered = new Set(pages.map(([, s]) => s.path));
    for (const route of ["about", "services", "pricing", "testimonials", "blog", "faqs", "contact", "book-consultation", "privacy-policy", "terms-conditions", "refund-policy"]) {
      expect(covered.has(`/${route}`), route).toBe(true);
    }
  });

  it("homepage text fits search limits", () => {
    expect(homeSeo.title.length).toBeLessThanOrEqual(MAX_TITLE);
    expect(homeSeo.description.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
    expect(homeSeo.description.length).toBeGreaterThanOrEqual(70);
  });
});

describe("clip", () => {
  it("leaves short text alone and collapses whitespace", () => {
    expect(clip("  Hello   world ")).toBe("Hello world");
  });

  it("cuts long text at a word boundary within the limit and adds …", () => {
    const out = clip("word ".repeat(80), 50);
    expect(out.length).toBeLessThanOrEqual(50);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\bwor…$/);
  });

  it("still cuts a single very long word", () => {
    expect(clip("a".repeat(300), 40).length).toBeLessThanOrEqual(40);
  });
});

describe("fullTitle", () => {
  it("adds the brand to short titles", () => {
    expect(fullTitle("Pricing")).toEqual({ text: `Pricing${TITLE_SUFFIX}`, absolute: false });
  });

  it("drops the brand when it would push the title past 60 characters", () => {
    const long = "x".repeat(MAX_TITLE - TITLE_SUFFIX.length + 1);
    expect(fullTitle(long)).toEqual({ text: long, absolute: true });
  });
});

describe("buildMetadata", () => {
  const meta = buildMetadata({ path: "/pricing", title: "Career Services Pricing", description: "A description that is long enough for search results to show." });

  it("sets the canonical address and the page's own share tags", () => {
    expect(meta.alternates?.canonical).toBe("/pricing");
    expect(meta.openGraph).toMatchObject({
      type: "website",
      url: "/pricing",
      title: `Career Services Pricing${TITLE_SUFFIX}`,
      siteName: "CareerAgent",
    });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", title: `Career Services Pricing${TITLE_SUFFIX}` });
  });

  it("always includes a share image so links show a preview", () => {
    expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url: "/opengraph-image" })]);
    expect(meta.twitter?.images).toEqual(["/opengraph-image"]);
  });

  it("uses a post's own image and article type for blog posts", () => {
    const post = buildMetadata({
      path: "/blog/hello",
      title: "Hello",
      description: "A post description that is long enough to be useful in search.",
      type: "article",
      publishedTime: "2026-01-02",
      image: "/uploads/cmabc123",
    });
    expect(post.openGraph).toMatchObject({ type: "article", publishedTime: "2026-01-02" });
    expect(post.openGraph?.images).toEqual([expect.objectContaining({ url: "/uploads/cmabc123" })]);
  });

  it("keeps a very long admin-written title whole instead of adding the brand", () => {
    const title = "A very long search title written in the admin panel for one post";
    const post = buildMetadata({ path: "/blog/x", title, description: "d".repeat(80) });
    expect(post.title).toEqual({ absolute: title });
    expect(post.openGraph?.title).toBe(title);
  });

  it("trims an over-long description to the search limit", () => {
    const m = buildMetadata({ path: "/x", title: "Title here", description: "word ".repeat(100) });
    expect((m.description ?? "").length).toBeLessThanOrEqual(MAX_DESCRIPTION);
  });
});
