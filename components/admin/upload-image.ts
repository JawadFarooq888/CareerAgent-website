// Sends one image to the admin upload route and returns its public URL.
export async function uploadImage(file: File): Promise<string> {
  if (file.size > 2 * 1024 * 1024) throw new Error("Image is too large (2 MB max).");

  const body = new FormData();
  body.set("file", file);
  const res = await fetch("/admin/uploads", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? "Upload failed. Please try again.");
  return data.url;
}
