import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPrismaMock, form } from "../helpers/mocks";

const session = vi.hoisted(() => ({
  current: null as null | { user: { id: string; email?: string } },
}));
const prisma = vi.hoisted(() => ({ current: null as unknown as ReturnType<typeof createPrismaMock> }));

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
vi.mock("@/lib/prisma", () => ({
  get prisma() {
    return prisma.current;
  },
}));

const { POST: upload } = await import("@/app/admin/uploads/route");
const { GET: serve } = await import("@/app/uploads/[id]/route");
const { changePassword } = await import("@/lib/actions/account");

// Minimal valid file headers for each allowed type.
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 1, 2, 3]);
const SVG = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
const HTML = new TextEncoder().encode("<!doctype html><script>alert(document.cookie)</script>");

function uploadRequest(
  bytes: Uint8Array,
  { name = "photo.png", type = "image/png", origin = "https://site.test" } = {}
) {
  const body = new FormData();
  body.set("file", new File([bytes as BlobPart], name, { type }));
  return new Request("https://site.test/admin/uploads", {
    method: "POST",
    body,
    headers: { host: "site.test", ...(origin ? { origin } : {}) },
  });
}

beforeEach(() => {
  prisma.current = createPrismaMock();
  prisma.current.upload.create.mockResolvedValue({ id: "cmupload12345" });
  session.current = { user: { id: "admin-1", email: "admin@example.com" } };
});

describe("POST /admin/uploads", () => {
  const uploadModel = () => prisma.current.upload;

  it("stores a real PNG and returns its URL", async () => {
    const res = await upload(uploadRequest(PNG));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ url: "/uploads/cmupload12345" });
    expect(uploadModel().create).toHaveBeenCalledWith({
      data: expect.objectContaining({ mimeType: "image/png", filename: "photo.png", size: PNG.length }),
      select: { id: true },
    });
  });

  it("rejects visitors who are not signed in", async () => {
    session.current = null;
    expect((await upload(uploadRequest(PNG))).status).toBe(401);
    expect(uploadModel().create).not.toHaveBeenCalled();
  });

  it.each([
    ["another site (CSRF)", "https://evil.example"],
    ["a missing Origin header", ""],
  ])("rejects requests from %s", async (_label, origin) => {
    expect((await upload(uploadRequest(PNG, { origin }))).status).toBe(403);
    expect(uploadModel().create).not.toHaveBeenCalled();
  });

  it.each([
    ["an SVG with a script", SVG, "logo.svg", "image/svg+xml"],
    ["an SVG renamed to .png", SVG, "logo.png", "image/png"],
    ["an HTML page renamed to .jpg", HTML, "cat.jpg", "image/jpeg"],
  ])("rejects %s", async (_label, bytes, name, type) => {
    const res = await upload(uploadRequest(bytes, { name, type }));
    expect(res.status).toBe(415);
    expect(uploadModel().create).not.toHaveBeenCalled();
  });

  it("rejects files over 2 MB", async () => {
    const big = new Uint8Array(2 * 1024 * 1024 + 1);
    big.set(PNG);
    expect((await upload(uploadRequest(big))).status).toBe(413);
    expect(uploadModel().create).not.toHaveBeenCalled();
  });

  it("cleans dangerous characters from the file name", async () => {
    await upload(uploadRequest(PNG, { name: '../../<img src=x onerror=alert(1)>".png' }));
    const { filename } = uploadModel().create.mock.calls[0][0].data;
    expect(filename).not.toMatch(/[<>"/\\]/);
  });
});

describe("GET /uploads/[id]", () => {
  const findUnique = () => prisma.current.upload.findUnique;
  const get = (id: string) => serve(new Request(`https://site.test/uploads/${id}`), { params: Promise.resolve({ id }) });

  it("serves the image with safe, long-lived caching headers", async () => {
    findUnique().mockResolvedValue({ mimeType: "image/png", data: PNG });
    const res = await get("cmupload12345");

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("cache-control")).toContain("immutable");
    expect(res.headers.get("content-security-policy")).toContain("sandbox");
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(PNG);
  });

  it("returns 404 for an unknown image", async () => {
    expect((await get("cmunknown12345")).status).toBe(404);
  });

  it.each(["../../etc/passwd", "a", "x".repeat(100), "id;drop table"])(
    "returns 404 for malformed id %j without querying",
    async (id) => {
      expect((await get(id)).status).toBe(404);
      expect(findUnique()).not.toHaveBeenCalled();
    }
  );
});

describe("changePassword", () => {
  const currentHash = bcrypt.hashSync("old-password-123", 4);
  const submit = (fields: Record<string, string>) => changePassword(null, form(fields));
  const valid = {
    currentPassword: "old-password-123",
    newPassword: "a-much-longer-new-password",
    confirmPassword: "a-much-longer-new-password",
  };

  beforeEach(() => {
    prisma.current.adminUser.findUnique.mockResolvedValue({ id: "admin-1", passwordHash: currentHash });
  });

  it("requires a signed-in admin", async () => {
    session.current = null;
    await expect(submit(valid)).rejects.toThrow("Unauthorized");
    expect(prisma.current.adminUser.update).not.toHaveBeenCalled();
  });

  it("refuses a wrong current password", async () => {
    const result = await submit({ ...valid, currentPassword: "guess" });
    expect(result).toEqual({ ok: false, message: "Current password is incorrect." });
    expect(prisma.current.adminUser.update).not.toHaveBeenCalled();
  });

  it.each([
    ["too short", { newPassword: "short", confirmPassword: "short" }],
    ["not confirmed", { confirmPassword: "something-else-entirely" }],
    ["same as current", { newPassword: "old-password-123", confirmPassword: "old-password-123" }],
  ])("refuses a new password that is %s", async (_label, override) => {
    const result = await submit({ ...valid, ...override });
    expect(result?.ok).toBe(false);
    expect(prisma.current.adminUser.update).not.toHaveBeenCalled();
  });

  it("stores a bcrypt hash of the new password, never the password itself", async () => {
    const result = await submit(valid);
    expect(result?.ok).toBe(true);

    const { data, where } = prisma.current.adminUser.update.mock.calls[0][0];
    expect(where).toEqual({ id: "admin-1" });
    expect(data.passwordHash).not.toContain(valid.newPassword);
    expect(await bcrypt.compare(valid.newPassword, data.passwordHash)).toBe(true);
  });

  it("only ever changes the signed-in admin's own password", async () => {
    await submit(valid);
    expect(prisma.current.adminUser.findUnique).toHaveBeenCalledWith({ where: { id: "admin-1" } });
  });
});
