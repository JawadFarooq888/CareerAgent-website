import { describe, expect, it } from "vitest";
import { detectImageType, isSafeImageUrl, safeFilename } from "@/lib/uploads";
import { blogPostSchema } from "@/lib/validations/blog";
import { changePasswordSchema } from "@/lib/validations/account";
import { toBlogPostData } from "@/lib/blog";

const bytes = (...values: number[]) => new Uint8Array([...values, ...new Array(12).fill(0)]);
const ascii = (s: string) => new TextEncoder().encode(s.padEnd(16, " "));

describe("detectImageType", () => {
  it.each([
    ["PNG", bytes(0x89, 0x50, 0x4e, 0x47), "image/png"],
    ["JPEG", bytes(0xff, 0xd8, 0xff, 0xe0), "image/jpeg"],
    ["GIF", ascii("GIF89a"), "image/gif"],
    ["WebP", ascii("RIFF\0\0\0\0WEBPVP8 "), "image/webp"],
  ])("recognises %s from its bytes", (_label, input, expected) => {
    expect(detectImageType(input)).toBe(expected);
  });

  it.each([
    ["SVG", ascii('<svg xmlns="http://www.w3.org/2000/svg">')],
    ["HTML", ascii("<!doctype html><script>")],
    ["PDF", ascii("%PDF-1.7")],
    ["too short", new Uint8Array([0x89, 0x50])],
  ])("rejects %s", (_label, input) => {
    expect(detectImageType(input)).toBeNull();
  });
});

describe("isSafeImageUrl", () => {
  it.each(["/uploads/cmabc123", "https://cdn.example.com/a.png"])("allows %j", (url) => {
    expect(isSafeImageUrl(url)).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "http://insecure.example/a.png",
    "data:image/png;base64,AAAA",
    "/uploads/../admin",
    "//evil.example/a.png",
    'https://x.example/a.png" onerror="alert(1)',
  ])("blocks %j", (url) => {
    expect(isSafeImageUrl(url)).toBe(false);
  });
});

describe("safeFilename", () => {
  it("keeps normal names and strips path and markup characters", () => {
    expect(safeFilename("My Photo-1.png")).toBe("My Photo-1.png");
    expect(safeFilename("../../<b>x</b>.png")).not.toMatch(/[<>/]/);
    expect(safeFilename("<<>>")).toBe("image");
  });
});

describe("blog cover image", () => {
  const post = {
    title: "Hello",
    slug: "hello",
    excerpt: "An excerpt here.",
    content: "Content that is long enough.",
    published: true,
  };

  it.each(["", "/uploads/cmabc123", "https://cdn.example.com/a.jpg"])("accepts %j", (coverImage) => {
    expect(blogPostSchema.safeParse({ ...post, coverImage }).success).toBe(true);
  });

  it.each(["javascript:alert(1)", "http://x.example/a.png", "not a url"])("rejects %j", (coverImage) => {
    expect(blogPostSchema.safeParse({ ...post, coverImage }).success).toBe(false);
  });

  it("drops an unsafe cover image already stored in the database", () => {
    const row = {
      slug: "a",
      title: "A",
      excerpt: "E",
      content: "C",
      category: "X",
      publishedAt: new Date(),
      createdAt: new Date(),
      seoTitle: null,
      seoDescription: null,
    };
    expect(toBlogPostData({ ...row, coverImage: "javascript:alert(1)" }).coverImage).toBeUndefined();
    expect(toBlogPostData({ ...row, coverImage: "/uploads/cmabc123" }).coverImage).toBe("/uploads/cmabc123");
  });
});

describe("changePasswordSchema", () => {
  const ok = { currentPassword: "old", newPassword: "x".repeat(12), confirmPassword: "x".repeat(12) };

  it("accepts a 12+ character confirmed password", () => {
    expect(changePasswordSchema.safeParse(ok).success).toBe(true);
  });

  it("rejects short, unconfirmed or unchanged passwords", () => {
    expect(changePasswordSchema.safeParse({ ...ok, newPassword: "short", confirmPassword: "short" }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ ...ok, confirmPassword: "different-password" }).success).toBe(false);
    expect(
      changePasswordSchema.safeParse({ currentPassword: "same-password-1", newPassword: "same-password-1", confirmPassword: "same-password-1" }).success
    ).toBe(false);
  });
});
