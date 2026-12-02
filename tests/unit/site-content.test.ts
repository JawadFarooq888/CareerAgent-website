import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPrismaMock } from "../helpers/mocks";

const prisma = vi.hoisted(() => ({ current: null as unknown as ReturnType<typeof createPrismaMock> }));
vi.mock("@/lib/prisma", () => ({
  get prisma() {
    return prisma.current;
  },
}));

const { getFaqs, getServices, getSiteSettings, defaultSiteSettings } = await import(
  "@/lib/site-data"
);
const { faqs, services } = await import("@/lib/placeholder-data");
const { faqSchema, serviceSchema, siteSettingsSchema, slugify } = await import(
  "@/lib/validations/site"
);
const { csvCell, toCsv } = await import("@/lib/csv");

const dbDown = () => Promise.reject(new Error("ECONNREFUSED"));

beforeEach(() => {
  prisma.current = createPrismaMock();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("getFaqs", () => {
  it("reads published FAQs in sort order", async () => {
    prisma.current.faq.findMany.mockResolvedValue([
      { id: "1", question: "Q?", answer: "A.", order: 0, published: true },
    ]);
    expect(await getFaqs()).toEqual([{ question: "Q?", answer: "A." }]);
    expect(prisma.current.faq.findMany).toHaveBeenCalledWith({
      where: { published: true },
      orderBy: { order: "asc" },
    });
  });

  it("falls back to the built-in FAQs if the database is down", async () => {
    prisma.current.faq.findMany.mockImplementation(dbDown);
    expect(await getFaqs()).toHaveLength(faqs.length);
  });
});

describe("getServices", () => {
  it("reads published services", async () => {
    prisma.current.service.findMany.mockResolvedValue([
      { id: "1", slug: "a", title: "A", summary: "S", icon: "Map", order: 0, published: true },
    ]);
    expect(await getServices()).toEqual([{ slug: "a", title: "A", summary: "S", icon: "Map" }]);
  });

  it("falls back to the built-in services if the database is down", async () => {
    prisma.current.service.findMany.mockImplementation(dbDown);
    expect(await getServices()).toHaveLength(services.length);
  });
});

describe("getSiteSettings", () => {
  it("uses the code defaults when nothing is saved", async () => {
    expect(await getSiteSettings()).toEqual(defaultSiteSettings);
  });

  it("applies saved values, including blank ones that hide a link", async () => {
    prisma.current.contentBlock.findMany.mockResolvedValue([
      { id: "1", key: "settings.email", value: "new@example.com" },
      { id: "2", key: "settings.twitter", value: "" },
      { id: "3", key: "settings.notARealSetting", value: "ignored" },
    ]);

    const settings = await getSiteSettings();

    expect(settings.email).toBe("new@example.com");
    expect(settings.twitter).toBe("");
    expect(settings.phone).toBe(defaultSiteSettings.phone);
    expect(settings).not.toHaveProperty("notARealSetting");
  });

  it("falls back to the defaults if the database is down", async () => {
    prisma.current.contentBlock.findMany.mockImplementation(dbDown);
    expect(await getSiteSettings()).toEqual(defaultSiteSettings);
  });
});

describe("slugify", () => {
  it.each([
    ["Resume Writing", "resume-writing"],
    ["  Résumé & Cover Letters!  ", "resume-cover-letters"],
    ["LinkedIn -- Profile", "linkedin-profile"],
    ["<script>alert(1)</script>", "scriptalert1script"],
  ])("%j -> %j", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe("faqSchema", () => {
  it("accepts a valid FAQ and rejects empty or oversized ones", () => {
    const ok = { question: "What is it?", answer: "It is a thing.", published: true };
    expect(faqSchema.safeParse(ok).success).toBe(true);
    expect(faqSchema.safeParse({ ...ok, question: "" }).success).toBe(false);
    expect(faqSchema.safeParse({ ...ok, answer: "a".repeat(3001) }).success).toBe(false);
  });
});

describe("serviceSchema", () => {
  const ok = { title: "Resume Writing", summary: "We write resumes well.", icon: "FileText", published: true };

  it("fills in the link name from the title", () => {
    expect(serviceSchema.parse(ok).slug).toBe("resume-writing");
    expect(serviceSchema.parse({ ...ok, slug: "custom-link" }).slug).toBe("custom-link");
  });

  it("rejects an unknown icon or an invalid link name", () => {
    expect(serviceSchema.safeParse({ ...ok, icon: "Skull" }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...ok, slug: "Bad Link!" }).success).toBe(false);
  });
});

describe("siteSettingsSchema", () => {
  const ok = {
    ownerName: "Jane Doe",
    ownerTitle: "Career Agent",
    notificationEmail: "leads@example.com",
    email: "me@example.com",
    phone: "+1 555 0100",
    whatsappNumber: "",
    address: "",
    linkedin: "",
    twitter: "",
    instagram: "",
    gaMeasurementId: "",
    gscVerification: "",
  };

  it("accepts a Google Analytics ID and rejects anything that is not one", () => {
    expect(siteSettingsSchema.safeParse({ ...ok, gaMeasurementId: "G-ABC123XYZ9" }).success).toBe(true);
    for (const bad of ["UA-12345-1", "G-", "G-abc'); alert(1);//", "https://example.com"]) {
      expect(siteSettingsSchema.safeParse({ ...ok, gaMeasurementId: bad }).success, bad).toBe(false);
    }
  });

  it("accepts a Search Console code, or the whole meta tag, and keeps just the code", () => {
    const code = "abcDEF123_-abcDEF123_-abcDEF123";
    expect(siteSettingsSchema.parse({ ...ok, gscVerification: code }).gscVerification).toBe(code);
    expect(
      siteSettingsSchema.parse({
        ...ok,
        gscVerification: `<meta name="google-site-verification" content="${code}" />`,
      }).gscVerification
    ).toBe(code);
    expect(siteSettingsSchema.safeParse({ ...ok, gscVerification: "short" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...ok, gscVerification: '"><script>alert(1)</script>' }).success).toBe(false);
  });

  it("accepts blanks for optional fields", () => {
    expect(siteSettingsSchema.safeParse(ok).success).toBe(true);
  });

  it("normalises the WhatsApp number to digits", () => {
    expect(siteSettingsSchema.parse({ ...ok, whatsappNumber: "+92 (300) 123-4567" }).whatsappNumber).toBe(
      "923001234567"
    );
    expect(siteSettingsSchema.safeParse({ ...ok, whatsappNumber: "12" }).success).toBe(false);
  });

  it.each(["javascript:alert(1)", "http://example.com", "data:text/html,hi", "https://"])(
    "rejects unsafe social link %j",
    (link) => {
      expect(siteSettingsSchema.safeParse({ ...ok, instagram: link }).success).toBe(false);
    }
  );

  it("rejects an invalid email", () => {
    expect(siteSettingsSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
  });

  it("requires a valid lead-notification email and an owner name", () => {
    expect(siteSettingsSchema.safeParse({ ...ok, notificationEmail: "" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...ok, ownerName: " " }).success).toBe(false);
  });
});

describe("CSV export helpers", () => {
  it.each(["=1+1", "+1", "-1", "@SUM(A1)"])("prefixes formula-like value %j", (value) => {
    expect(csvCell(value)).toBe(`"'${value}"`);
  });

  it("quotes cells and doubles inner quotes", () => {
    expect(toCsv([["a", 'b "c"'], ["d,e", "f"]])).toBe('"a","b ""c"""\r\n"d,e","f"\r\n');
  });
});
