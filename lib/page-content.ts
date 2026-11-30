import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings, type SiteSettings } from "@/lib/site-data";
import { CONTENT_PREFIX, contentFields } from "@/lib/page-content-registry";

export type Tokens = Record<string, string>;

export function buildTokens(settings: SiteSettings): Tokens {
  const { legal } = siteConfig;
  return {
    siteName: siteConfig.name,
    ownerName: settings.ownerName,
    ownerTitle: settings.ownerTitle,
    email: settings.email,
    legalEntity: legal.registeredAddress ? `${legal.name}, ${legal.registeredAddress}` : legal.name,
    refundDays: String(legal.refundWindowDays),
  };
}

// Replace {placeholders}; unknown ones are left as typed.
export function fillTokens(value: string, tokens: Tokens): string {
  return value.replace(/\{(\w+)\}/g, (match, name: string) => tokens[name] ?? match);
}

export function toLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

async function loadOverrides(): Promise<Map<string, string>> {
  try {
    const rows = await prisma.contentBlock.findMany({
      where: { key: { startsWith: CONTENT_PREFIX } },
    });
    return new Map(rows.map((r) => [r.key.slice(CONTENT_PREFIX.length), r.value]));
  } catch (error) {
    console.error("Page content: database unavailable, using original text.", error);
    return new Map();
  }
}

// Edited text from the admin panel, falling back to the original text.
export const getPageText = cache(async () => {
  const [overrides, settings] = await Promise.all([loadOverrides(), getSiteSettings()]);
  const tokens = buildTokens(settings);

  const raw = (key: string): string => {
    const field = contentFields[key];
    if (!field) {
      console.error(`Page content: unknown key "${key}"`);
      return "";
    }
    return overrides.get(key) ?? field.default;
  };

  const t = (key: string) => fillTokens(raw(key), tokens);
  const list = (key: string) => toLines(t(key));

  return { t, list, settings };
});
