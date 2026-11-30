// Image upload rules shared by the upload route and its tests.

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

// SVG is deliberately not allowed: it can carry scripts.
const SIGNATURES: { mimeType: string; matches: (b: Uint8Array) => boolean }[] = [
  { mimeType: "image/png", matches: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mimeType: "image/jpeg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mimeType: "image/gif", matches: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38 },
  {
    mimeType: "image/webp",
    matches: (b) =>
      String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...b.slice(8, 12)) === "WEBP",
  },
];

// Decide the type from the file's actual bytes, never from its name or the
// browser-reported type, so a script renamed to .png is rejected.
export function detectImageType(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  return SIGNATURES.find((s) => s.matches(bytes))?.mimeType ?? null;
}

export function safeFilename(name: string): string {
  const cleaned = name.replace(/[^\w.\- ]+/g, "").trim().slice(0, 120);
  return cleaned || "image";
}

// Cover images and links may point at an uploaded file or an https URL.
export function isSafeImageUrl(value: string): boolean {
  return /^\/uploads\/[a-z0-9]+$/i.test(value) || /^https:\/\/[^\s"'<>]+$/i.test(value);
}
