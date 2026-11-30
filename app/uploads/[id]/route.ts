import { prisma } from "@/lib/prisma";

// Serves an uploaded image. Files never change once uploaded, so browsers and
// CDNs may cache them for a long time.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/i.test(id)) return new Response("Not found", { status: 404 });

  let upload: { mimeType: string; data: Uint8Array } | null;
  try {
    upload = await prisma.upload.findUnique({ where: { id }, select: { mimeType: true, data: true } });
  } catch {
    return new Response("Temporarily unavailable", { status: 503 });
  }
  if (!upload) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(upload.data), {
    headers: {
      "Content-Type": upload.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      // Belt and braces: even if a file were mis-typed, it cannot run scripts.
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Disposition": "inline",
    },
  });
}
