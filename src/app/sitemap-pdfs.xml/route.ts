import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/site-config";

export const revalidate = 3600;

const PDF_URLS = [
  {
    loc: `${siteConfig.url}/downloads/mppsc-prelims-syllabus-in-hindi.pdf`,
    lastmod: "2026-12-04",
  },
  {
    loc: `${siteConfig.url}/downloads/mppsc-prelims-syllabus-in-english.pdf`,
    lastmod: "2026-12-04",
  },
  {
    loc: `${siteConfig.url}/downloads/mppsc-mains-syllabus-in-hindi.pdf`,
    lastmod: "2026-12-04",
  },
  {
    loc: `${siteConfig.url}/downloads/mppsc-mains-syllabus-in-english.pdf`,
    lastmod: "2026-12-04",
  },
  {
    loc: `${siteConfig.url}/downloads/mp-patwari-group-2-subgroup-4-rulebook-2026.pdf`,
    lastmod: "2026-08-05",
  },
];

export async function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PDF_URLS.map(
  (p) => `  <url>
    <loc>${p.loc}</loc>
    <lastmod>${p.lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.95</priority>
  </url>`,
).join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
