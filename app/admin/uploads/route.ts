import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MAX_UPLOAD_BYTES, detectImageType, safeFilename } from "@/lib/uploads";

const json = (body: object, status: number) => Response.json(body, { status });

// Uploads one image from the admin editor and returns its public URL.
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return json({ error: "Please sign in again." }, 401);

  // Only accept requests made by this site's own pages (CSRF protection).
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return json({ error: "Request not allowed." }, 403);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_UPLOAD_BYTES + 64 * 1024) {
    return json({ error: "Image is too large (2 MB max)." }, 413);
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return json({ error: "No image received." }, 400);
  }
  if (!(file instanceof File)) return json({ error: "No image received." }, 400);
  if (file.size > MAX_UPLOAD_BYTES) return json({ error: "Image is too large (2 MB max)." }, 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = detectImageType(bytes);
  if (!mimeType) {
    return json({ error: "Only PNG, JPG, WebP or GIF images are allowed." }, 415);
  }

  const upload = await prisma.upload.create({
    data: { filename: safeFilename(file.name), mimeType, size: bytes.length, data: bytes },
    select: { id: true },
  });

  return json({ url: `/uploads/${upload.id}` }, 201);
}
