import { createFileRoute } from "@tanstack/react-router";

import { langUrl, seoLangs } from "@/lib/seo";
import { mergeConcerts, type ConcertOverride } from "@/lib/site-concerts";
import { merge, type ItemOverride } from "@/lib/site-items";

// Публичные страницы; /admin и /api сюда не входят.
const STATIC_PATHS = [
  "/",
  "/about",
  "/concerts",
  "/music",
  "/music/concerts",
  "/music/transcriptions",
  "/music/improvisations",
  "/poetry",
  "/press",
  "/gallery",
  "/contacts",
];

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] ?? c);
}

function urlEntry(path: string): string {
  const alternates = seoLangs
    .map((lang) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(langUrl(path, lang))}"/>`)
    .join("");
  const def = `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(langUrl(path, "en"))}"/>`;
  return seoLangs.map((lang) => `<url><loc>${escapeXml(langUrl(path, lang))}</loc>${alternates}${def}</url>`).join("");
}

async function loadOverrides(): Promise<{ items: ItemOverride[]; concerts: ConcertOverride[] }> {
  if (!process.env["DATABASE_URL"]) return { items: [], concerts: [] };
  const { dbQuery } = await import("@/lib/db.server");
  const { itemsSelect, rowToItem } = await import("@/lib/items.functions");
  const { concertsSelect, rowToOverride } = await import("@/lib/concerts.functions");
  // Ошибка базы даёт 500, а не неполный sitemap.
  const [items, concerts] = await Promise.all([dbQuery(itemsSelect), dbQuery(concertsSelect)]);
  return {
    items: (items as Parameters<typeof rowToItem>[0][]).map(rowToItem),
    concerts: (concerts as Parameters<typeof rowToOverride>[0][]).map(rowToOverride),
  };
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { items, concerts } = await loadOverrides();
        const paths = [
          ...STATIC_PATHS,
          ...mergeConcerts(concerts).all.map((c) => `/concerts/${c.slug}`),
          ...merge("work", items).map((w) => `/music/works/${w.slug}`),
          ...merge("transcription", items).map((t) => `/music/transcriptions/${t.slug}`),
          ...merge("press", items).map((p) => `/press/${p.slug}`),
        ];
        const unique = [...new Set(paths)].filter((p) => /^\/[a-z0-9\-/]*$/i.test(p));
        const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${unique.map(urlEntry).join("")}</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
