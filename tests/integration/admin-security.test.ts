import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPrismaMock, form } from "../helpers/mocks";

// Mock next-auth itself (not @/lib/auth) so the real requireAdmin() and the
// real proxy logic are what get tested.
const session = vi.hoisted(() => ({ current: null as null | { user: { id: string } } }));
const prisma = vi.hoisted(() => ({ current: null as unknown as ReturnType<typeof createPrismaMock> }));

vi.mock("next-auth", () => {
  const auth = (arg?: unknown) => {
    if (typeof arg === "function") {
      return (req: object) => arg({ ...req, auth: session.current });
    }
    return Promise.resolve(session.current);
  };
  return {
    default: () => ({ handlers: {}, auth, signIn: vi.fn(), signOut: vi.fn() }),
    AuthError: class AuthError extends Error {},
  };
});
vi.mock("next-auth/providers/credentials", () => ({ default: (c: unknown) => c }));
vi.mock("@/lib/prisma", () => ({
  get prisma() {
    return prisma.current;
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { url });
  },
}));

const blog = await import("@/lib/actions/blog");
const pricing = await import("@/lib/actions/pricing");
const testimonials = await import("@/lib/actions/testimonials");
const faqs = await import("@/lib/actions/faqs");
const services = await import("@/lib/actions/services");
const settings = await import("@/lib/actions/settings");
const subscribers = await import("@/lib/actions/subscribers");
const account = await import("@/lib/actions/account");
const pageContent = await import("@/lib/actions/page-content");
const inquiries = await import("@/lib/actions/inquiries");
const { GET: exportSubscribers } = await import("@/app/admin/(dashboard)/newsletter/export/route");
const { default: proxy } = await import("@/proxy");

const anyForm = () =>
  form({
    title: "Hello",
    slug: "hello",
    excerpt: "An excerpt long enough.",
    content: "Content that is long enough to pass validation.",
    name: "Starter",
    price: "$1",
    features: "a",
    ctaText: "Buy",
    quote: "A quote long enough.",
    rating: "5",
    question: "A question?",
    answer: "An answer long enough.",
    summary: "A summary long enough.",
    icon: "Target",
    email: "owner@example.com",
  });

// Every admin Server Action, called the way an attacker would via direct POST.
const adminActions: [string, () => Promise<unknown>][] = [
  ["createBlogPost", () => blog.createBlogPost(null, anyForm())],
  ["updateBlogPost", () => blog.updateBlogPost("id", null, anyForm())],
  ["deleteBlogPost", () => blog.deleteBlogPost("id")],
  ["createPricingPackage", () => pricing.createPricingPackage(null, anyForm())],
  ["updatePricingPackage", () => pricing.updatePricingPackage("id", null, anyForm())],
  ["deletePricingPackage", () => pricing.deletePricingPackage("id")],
  ["createTestimonial", () => testimonials.createTestimonial(null, anyForm())],
  ["updateTestimonial", () => testimonials.updateTestimonial("id", null, anyForm())],
  ["deleteTestimonial", () => testimonials.deleteTestimonial("id")],
  ["createFaq", () => faqs.createFaq(null, anyForm())],
  ["updateFaq", () => faqs.updateFaq("id", null, anyForm())],
  ["deleteFaq", () => faqs.deleteFaq("id")],
  ["createService", () => services.createService(null, anyForm())],
  ["updateService", () => services.updateService("id", null, anyForm())],
  ["deleteService", () => services.deleteService("id")],
  ["updateSiteSettings", () => settings.updateSiteSettings(null, anyForm())],
  ["deleteSubscriber", () => subscribers.deleteSubscriber("id")],
  ["changePassword", () => account.changePassword(null, anyForm())],
  ["savePageContent", () => pageContent.savePageContent("global", null, anyForm())],
  ["resetPageContent", () => pageContent.resetPageContent("global")],
  ["updateInquiryStatus", () => inquiries.updateInquiryStatus("id", "CLOSED")],
];

const allPrismaCalls = () => {
  const { $transaction: _tx, ...models } = prisma.current;
  return Object.values(models).flatMap((m) => Object.values(m).flatMap((fn) => fn.mock.calls));
};

beforeEach(() => {
  prisma.current = createPrismaMock();
  session.current = null;
});

describe("admin Server Actions without a session", () => {
  it("covers every exported admin action", () => {
    const exported = [
      blog,
      pricing,
      testimonials,
      faqs,
      services,
      settings,
      subscribers,
      account,
      pageContent,
      inquiries,
    ].flatMap((mod) =>
      Object.entries(mod).filter(([, v]) => typeof v === "function").map(([k]) => k)
    );
    expect(exported.sort()).toEqual(adminActions.map(([name]) => name).sort());
  });

  it.each(adminActions)("%s is rejected and never touches the database", async (_name, call) => {
    await expect(call()).rejects.toThrow("Unauthorized");
    expect(allPrismaCalls()).toHaveLength(0);
    expect(prisma.current.$transaction).not.toHaveBeenCalled();
  });

  it("newsletter CSV export returns 401 and no data", async () => {
    const res = await exportSubscribers();
    expect(res.status).toBe(401);
    expect(prisma.current.newsletterSubscriber.findMany).not.toHaveBeenCalled();
  });
});

describe("admin Server Actions with a session", () => {
  beforeEach(() => {
    session.current = { user: { id: "admin-1" } };
  });

  it("createBlogPost saves and redirects", async () => {
    await expect(blog.createBlogPost(null, anyForm())).rejects.toMatchObject({
      url: "/admin/blog",
    });
    expect(prisma.current.blogPost.create).toHaveBeenCalledOnce();
  });

  it("createBlogPost reports validation errors instead of saving", async () => {
    const result = await blog.createBlogPost(null, form({ title: "x" }));
    expect(result).toEqual({ ok: false, message: expect.any(String) });
    expect(prisma.current.blogPost.create).not.toHaveBeenCalled();
  });

  it("deleteTestimonial deletes the given id", async () => {
    await testimonials.deleteTestimonial("t-1");
    expect(prisma.current.testimonial.delete).toHaveBeenCalledWith({ where: { id: "t-1" } });
  });

  it("createService builds the link name from the title", async () => {
    await expect(
      services.createService(
        null,
        form({ title: "Résumé & Cover Letters!", summary: "A summary long enough.", icon: "Mail" })
      )
    ).rejects.toMatchObject({ url: "/admin/services" });
    expect(prisma.current.service.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ slug: "resume-cover-letters", icon: "Mail" }),
    });
  });

  it("createService refuses an icon that is not in the list", async () => {
    const result = await services.createService(
      null,
      form({ title: "Hello", summary: "A summary long enough.", icon: "Bomb" })
    );
    expect(result?.ok).toBe(false);
    expect(prisma.current.service.create).not.toHaveBeenCalled();
  });

  it("updateSiteSettings saves every setting under the settings. prefix", async () => {
    const result = await settings.updateSiteSettings(
      null,
      form({
        ownerName: "Jane Doe",
        ownerTitle: "Career Agent",
        notificationEmail: "leads@example.com",
        email: "new@example.com",
        phone: "+1 555 0100",
        whatsappNumber: "+1 (555) 0100-999",
        address: "Remote",
        linkedin: "https://linkedin.com/in/me",
        twitter: "",
        instagram: "",
      })
    );
    expect(result?.ok).toBe(true);
    expect(prisma.current.contentBlock.upsert).toHaveBeenCalledTimes(12);
    expect(prisma.current.contentBlock.upsert).toHaveBeenCalledWith({
      where: { key: "settings.whatsappNumber" },
      update: { value: "15550100999" },
      create: { key: "settings.whatsappNumber", value: "15550100999" },
    });
  });

  it.each(["javascript:alert(1)", "http://insecure.example", "not a url"])(
    "updateSiteSettings rejects social link %j",
    async (link) => {
      const result = await settings.updateSiteSettings(
        null,
        form({
          ownerName: "Jane Doe",
          ownerTitle: "",
          notificationEmail: "a@b.co",
          email: "a@b.co",
          phone: "",
          whatsappNumber: "",
          address: "",
          linkedin: link,
          twitter: "",
          instagram: "",
        })
      );
      expect(result?.ok).toBe(false);
      expect(prisma.current.contentBlock.upsert).not.toHaveBeenCalled();
    }
  );

  it("newsletter CSV export neutralises formula injection", async () => {
    prisma.current.newsletterSubscriber.findMany.mockResolvedValue([
      { id: "1", email: "=HYPERLINK(\"http://evil\")@x.co", subscribedAt: new Date("2026-01-01") },
    ]);
    const res = await exportSubscribers();
    const body = await res.text();
    expect(res.headers.get("content-type")).toContain("text/csv");
    expect(body).toContain(`"'=HYPERLINK(""http://evil"")@x.co"`);
  });

  it("updateInquiryStatus rejects a status that is not in the enum", async () => {
    await expect(
      inquiries.updateInquiryStatus("id", "HACKED" as never)
    ).rejects.toThrow(/invalid status/i);
    expect(prisma.current.contactInquiry.update).not.toHaveBeenCalled();
  });
});

describe("proxy (admin route guard)", () => {
  const request = (pathname: string) => ({
    nextUrl: new URL(`https://site.test${pathname}`),
    url: `https://site.test${pathname}`,
  });
  const run = (pathname: string) =>
    (proxy as unknown as (req: object) => Response | undefined)(request(pathname));

  it.each(["/admin", "/admin/dashboard", "/admin/inquiries/abc", "/admin/login/../dashboard"])(
    "redirects anonymous visitors from %s to the login page",
    (pathname) => {
      const res = run(pathname);
      expect(res?.headers.get("location")).toBe("https://site.test/admin/login");
    }
  );

  it("lets anonymous visitors see the login page", () => {
    expect(run("/admin/login")).toBeUndefined();
  });

  it("sends logged-in admins from the login page to the dashboard", () => {
    session.current = { user: { id: "admin-1" } };
    expect(run("/admin/login")?.headers.get("location")).toBe(
      "https://site.test/admin/dashboard"
    );
  });

  it("lets logged-in admins through", () => {
    session.current = { user: { id: "admin-1" } };
    expect(run("/admin/dashboard")).toBeUndefined();
  });

  it("only runs on /admin routes", async () => {
    const { config } = await import("@/proxy");
    expect(config.matcher).toEqual(["/admin/:path*"]);
  });
});
