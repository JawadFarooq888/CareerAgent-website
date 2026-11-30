import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPrismaMock, form } from "../helpers/mocks";

const prisma = vi.hoisted(() => ({ current: null as unknown as ReturnType<typeof createPrismaMock> }));
const session = vi.hoisted(() => ({ current: null as null | { user: { id: string } } }));

vi.mock("@/lib/prisma", () => ({
  get prisma() {
    return prisma.current;
  },
}));
vi.mock("next-auth", () => ({
  default: () => ({
    handlers: {},
    auth: () => Promise.resolve(session.current),
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
  AuthError: class AuthError extends Error {},
}));
vi.mock("next-auth/providers/credentials", () => ({ default: (c: unknown) => c }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const { contentSections, contentFields, MAX_LENGTH, CONTENT_PREFIX } = await import(
  "@/lib/page-content-registry"
);
const { fillTokens, toLines, getPageText, buildTokens } = await import("@/lib/page-content");
const { defaultSiteSettings } = await import("@/lib/site-data");
const { savePageContent, resetPageContent } = await import("@/lib/actions/page-content");

beforeEach(() => {
  prisma.current = createPrismaMock();
  session.current = { user: { id: "admin-1" } };
  vi.spyOn(console, "error").mockImplementation(() => {});
});

// ── The registry ────────────────────────────────────────────────────────────
describe("page content registry", () => {
  const fields = contentSections.flatMap((s) => s.fields);

  it("has unique section ids and unique field keys", () => {
    const ids = contentSections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const keys = fields.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keeps every default within its length limit and every section non-empty", () => {
    for (const section of contentSections) expect(section.fields.length).toBeGreaterThan(0);
    for (const f of fields) expect(f.default.length).toBeLessThanOrEqual(MAX_LENGTH[f.type]);
  });

  it("only uses placeholders that exist", () => {
    const known = Object.keys(buildTokens(defaultSiteSettings));
    for (const f of fields) {
      for (const [, name] of f.default.matchAll(/\{(\w+)\}/g)) {
        expect(known, `"${name}" in ${f.key}`).toContain(name);
      }
    }
  });

  it("keeps the Paddle Merchant of Record sentence in the default terms", () => {
    expect(contentFields["legal.terms.body"].default).toContain(
      "Paddle.com is the Merchant of Record for all our orders"
    );
  });

  it("keeps the refund window inside Paddle's 14–90 day rule via {refundDays}", () => {
    expect(contentFields["legal.refund.body"].default).toContain("{refundDays}");
  });
});

// Walk the source so the admin can never offer a field that does nothing, and
// the site can never ask for text that has no field.
describe("registry matches the code", () => {
  const root = path.resolve(__dirname, "../..");
  const PREFIXES = ["global", "home", "about", "services", "pricing", "testimonials", "blog", "faqs", "contact", "book", "legal"];

  function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (name === "node_modules" || name === "generated" || name.startsWith(".")) continue;
      if (statSync(full).isDirectory()) walk(full, out);
      else if (/\.(ts|tsx)$/.test(name) && !/page-content-registry\.ts$/.test(name)) out.push(full);
    }
    return out;
  }

  const source = ["app", "components", "lib"]
    .flatMap((d) => walk(path.join(root, d)))
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");

  // Every quoted/template string that looks like a content key.
  const used = [...source.matchAll(/["'`]((?:global|home|about|services|pricing|testimonials|blog|faqs|contact|book|legal)\.[\w.${}]+)["'`]/g)]
    .map((m) => m[1])
    .filter((k) => !/\.(tsx?|css|json)$/.test(k) && PREFIXES.includes(k.split(".")[0]));

  const toRegex = (key: string) =>
    new RegExp("^" + key.replace(/\$\{[^}]*\}/g, "\\d+").replace(/\./g, "\\.") + "$");
  const patterns = used.map(toRegex);

  it("finds the keys the site asks for", () => {
    expect(used.length).toBeGreaterThan(40);
  });

  it("every key the code asks for exists in the registry", () => {
    const missing = used.filter((k) => !Object.keys(contentFields).some((rk) => toRegex(k).test(rk)));
    expect(missing).toEqual([]);
  });

  it("every registry field is actually used by the site", () => {
    const unused = Object.keys(contentFields).filter((rk) => !patterns.some((p) => p.test(rk)));
    expect(unused).toEqual([]);
  });
});

// ── Placeholders and helpers ────────────────────────────────────────────────
describe("fillTokens / toLines", () => {
  it("fills known placeholders and leaves unknown ones as typed", () => {
    expect(fillTokens("Hi {ownerName}, {nope}", { ownerName: "Jane" })).toBe("Hi Jane, {nope}");
  });

  it("splits lines, trims and drops blanks", () => {
    expect(toLines(" a \r\n\r\n b\n  \n")).toEqual(["a", "b"]);
  });
});

describe("getPageText", () => {
  it("returns the original text when nothing has been edited", async () => {
    const { t } = await getPageText();
    expect(t("home.hero.badge")).toBe(contentFields["home.hero.badge"].default);
  });

  it("returns edited text, with placeholders filled from Site Settings", async () => {
    prisma.current.contentBlock.findMany.mockImplementation(async (args: { where: { key: { startsWith: string } } }) =>
      args.where.key.startsWith === CONTENT_PREFIX
        ? [{ key: "content.about.hero.title", value: "Meet {ownerName}" }]
        : [{ key: "settings.ownerName", value: "Sam Lee" }]
    );
    const { t } = await getPageText();
    expect(t("about.hero.title")).toBe("Meet Sam Lee");
  });

  it("keeps an edited blank value blank (it hides the item) instead of restoring the default", async () => {
    prisma.current.contentBlock.findMany.mockImplementation(async (args: { where: { key: { startsWith: string } } }) =>
      args.where.key.startsWith === CONTENT_PREFIX ? [{ key: "content.home.stats.1.value", value: "" }] : []
    );
    const { t } = await getPageText();
    expect(t("home.stats.1.value")).toBe("");
  });

  it("falls back to the original text when the database is down", async () => {
    prisma.current.contentBlock.findMany.mockRejectedValue(new Error("ECONNREFUSED"));
    const { t } = await getPageText();
    expect(t("home.hero.badge")).toBe(contentFields["home.hero.badge"].default);
  });

  it("splits a lines field into a list", async () => {
    const { list } = await getPageText();
    expect(list("home.hero.highlights")).toHaveLength(3);
  });
});

// ── Saving ──────────────────────────────────────────────────────────────────
describe("savePageContent", () => {
  const section = contentSections.find((s) => s.id === "home-stats")!;
  const allDefaults = () =>
    Object.fromEntries(section.fields.map((f) => [f.key, f.default]));

  it("requires a signed-in admin", async () => {
    session.current = null;
    await expect(savePageContent(section.id, null, form(allDefaults()))).rejects.toThrow("Unauthorized");
    expect(prisma.current.$transaction).not.toHaveBeenCalled();
  });

  it("rejects an unknown section", async () => {
    expect(await savePageContent("nope", null, form({}))).toEqual({ ok: false, message: "Unknown section." });
  });

  it("stores only edited fields and clears fields that equal the original", async () => {
    const result = await savePageContent(
      section.id,
      null,
      form({ ...allDefaults(), "home.stats.1.value": "500+" })
    );

    expect(result?.ok).toBe(true);
    expect(prisma.current.contentBlock.upsert).toHaveBeenCalledTimes(1);
    expect(prisma.current.contentBlock.upsert).toHaveBeenCalledWith({
      where: { key: "content.home.stats.1.value" },
      update: { value: "500+" },
      create: { key: "content.home.stats.1.value", value: "500+" },
    });
    expect(prisma.current.contentBlock.deleteMany).toHaveBeenCalledTimes(section.fields.length - 1);
  });

  it("saves a blank value so an item can be hidden", async () => {
    await savePageContent(section.id, null, form({ ...allDefaults(), "home.stats.4.value": "" }));
    expect(prisma.current.contentBlock.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: { key: "content.home.stats.4.value", value: "" } })
    );
  });

  it("flattens line breaks in single-line fields and keeps them in text areas", async () => {
    const hero = contentSections.find((s) => s.id === "home-hero")!;
    const defaults = Object.fromEntries(hero.fields.map((f) => [f.key, f.default]));
    await savePageContent(hero.id, null, form({ ...defaults, "home.hero.badge": "Line one\nLine two", "home.hero.subtext": "A\nB" }));

    const calls = prisma.current.contentBlock.upsert.mock.calls.map((c: unknown[]) => (c[0] as { create: { key: string; value: string } }).create);
    expect(calls.find((c) => c.key === "content.home.hero.badge")?.value).toBe("Line one Line two");
    expect(calls.find((c) => c.key === "content.home.hero.subtext")?.value).toBe("A\nB");
  });

  it("ignores fields that do not belong to the section", async () => {
    await savePageContent(section.id, null, form({ ...allDefaults(), "about.hero.title": "Hacked", "settings.email": "evil@example.com" }));
    const keys = prisma.current.contentBlock.upsert.mock.calls.map((c: unknown[]) => (c[0] as { where: { key: string } }).where.key);
    expect(keys).not.toContain("content.about.hero.title");
    expect(keys).not.toContain("settings.email");
  });

  it("refuses text longer than the limit", async () => {
    const result = await savePageContent(
      section.id,
      null,
      form({ ...allDefaults(), "home.stats.1.value": "x".repeat(MAX_LENGTH.text + 1) })
    );
    expect(result?.ok).toBe(false);
    expect(prisma.current.$transaction).not.toHaveBeenCalled();
  });
});

describe("resetPageContent", () => {
  it("deletes every saved value for that section only", async () => {
    await resetPageContent("home-stats");
    const where = prisma.current.contentBlock.deleteMany.mock.calls[0][0].where.key.in as string[];
    expect(where).toHaveLength(8);
    expect(where.every((k) => k.startsWith("content.home.stats."))).toBe(true);
  });
});
