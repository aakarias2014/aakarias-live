"use server";

import { getContentRepository } from "@/lib/content/content-repository";
import type { SearchHit } from "@/lib/search/algolia";
import type { Locale } from "@/lib/i18n/locales";
import { coursesData } from "@/data/courses";

function stripHtml(str: string): string {
  if (!str) return "";
  return str
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SYNONYM_GROUPS: string[][] = [
  ["syllabus", "सिलेबस", "पाठ्यक्रम"],
  ["mppsc", "एमपीपीएससी"],
  ["prelims", "प्रारंभिक", "प्रीलिम्स"],
  ["mains", "मुख्य", "मेन्स"],
];

function expandQueryTokens(rawQuery: string): string[] {
  const tokens = rawQuery
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const expanded = new Set<string>(tokens);
  for (const token of tokens) {
    for (const group of SYNONYM_GROUPS) {
      if (group.some((term) => term.toLowerCase() === token || token.includes(term.toLowerCase()))) {
        for (const syn of group) expanded.add(syn.toLowerCase());
      }
    }
  }
  return Array.from(expanded);
}

type StaticSearchPage = {
  id: string;
  titleHi: string;
  titleEn: string;
  excerptHi: string;
  excerptEn: string;
  category: string;
  hrefHi: string;
  hrefEn: string;
  keywords: string[];
};

const STATIC_SEARCH_PAGES: StaticSearchPage[] = [
  {
    id: "static-mppsc-syllabus",
    titleHi: "MPPSC Syllabus 2026-27 (एमपीपीएससी सिलेबस): Prelims & Mains Exam Pattern + PDF",
    titleEn: "MPPSC Syllabus 2026-27: Prelims & Mains Exam Pattern + Hindi/English PDF",
    excerptHi: "MPPSC प्रारंभिक (GS 10 इकाइयाँ + CSAT) और मुख्य परीक्षा (Paper 1-6) का सम्पूर्ण सिलेबस, परीक्षा पैटर्न एवं निःशुल्क PDF डाउनलोड।",
    excerptEn: "Complete MPPSC State Service Prelims (GS 10 Units + CSAT) and Mains (Paper 1-6) exam pattern and free Hindi/English PDF.",
    category: "MPPSC",
    hrefHi: "/mppsc/syllabus",
    hrefEn: "/en/mppsc/syllabus",
    keywords: ["mppsc", "एमपीपीएससी", "syllabus", "सिलेबस", "पाठ्यक्रम", "2026", "2027", "pdf", "prelims", "mains", "exam pattern"],
  },
  {
    id: "static-mppsc-prelims-syllabus",
    titleHi: "MPPSC Prelims Syllabus 2026-27 (एमपीपीएससी प्रारंभिक सिलेबस): GS 10 Units & CSAT PDF",
    titleEn: "MPPSC Prelims Syllabus 2026-27 PDF: GS 10 Units + CSAT (Hindi/English)",
    excerptHi: "MPPSC प्रारंभिक परीक्षा Paper 1 सामान्य अध्ययन की 10 इकाइयाँ और Paper 2 CSAT का विस्तृत सिलेबस व PDF।",
    excerptEn: "Unit-wise MPPSC Prelims Paper 1 GS (10 Units) and Paper 2 CSAT syllabus with free Hindi and English PDF.",
    category: "MPPSC",
    hrefHi: "/mppsc/prelims-syllabus",
    hrefEn: "/en/mppsc/prelims-syllabus",
    keywords: ["mppsc", "एमपीपीएससी", "prelims", "प्रारंभिक", "प्रीलिम्स", "syllabus", "सिलेबस", "पाठ्यक्रम", "gs", "csat", "pdf"],
  },
  {
    id: "static-mppsc-mains-syllabus",
    titleHi: "MPPSC Mains Syllabus 2026-27 (एमपीपीएससी मेन्स सिलेबस): Paper 1–6 Complete PDF",
    titleEn: "MPPSC Mains Syllabus 2026-27 PDF: Paper 1–6 Hindi & English",
    excerptHi: "MPPSC मुख्य परीक्षा पेपर 1 से 6 (GS 1–4, सामान्य हिंदी एवं निबंध) का सम्पूर्ण सिलेबस और PDF।",
    excerptEn: "Paper-wise MPPSC Mains descriptive syllabus (GS Papers 1–4, General Hindi, Essay) with marks and PDF.",
    category: "MPPSC",
    hrefHi: "/mppsc/mains-syllabus",
    hrefEn: "/en/mppsc/mains-syllabus",
    keywords: ["mppsc", "एमपीपीएससी", "mains", "मुख्य", "मेन्स", "syllabus", "सिलेबस", "पाठ्यक्रम", "paper 1", "paper 6", "pdf"],
  },
  {
    id: "static-mppsc-hub",
    titleHi: "MPPSC परीक्षा 2026-27 तैयारी हब — सिलेबस, नोट्स, PYQ और बैच",
    titleEn: "MPPSC Exam 2026-27 Preparation Hub — Syllabus, Notes, PYQ & Courses",
    excerptHi: "MPPSC प्रारंभिक, मुख्य परीक्षा, नोट्स, पिछले वर्षों के प्रश्न पत्र और लाइव बैच की संपूर्ण जानकारी।",
    excerptEn: "Complete hub for MPPSC syllabus, previous year papers, notes, topper copies, and coaching batches.",
    category: "MPPSC",
    hrefHi: "/mppsc",
    hrefEn: "/en/mppsc",
    keywords: ["mppsc", "एमपीपीएससी", "preparation", "notes", "pyq", "syllabus", "सिलेबस"],
  },
  {
    id: "static-mppsc-pyq",
    titleHi: "MPPSC Previous Year Question Papers (PYQ) PDF Download",
    titleEn: "MPPSC Previous Year Question Papers (PYQ) PDF Download",
    excerptHi: "MPPSC प्रारंभिक एवं मुख्य परीक्षा के पिछले वर्षों के प्रश्न पत्र हल सहित PDF डाउनलोड करें।",
    excerptEn: "Download MPPSC Prelims and Mains previous year question papers with solutions in PDF.",
    category: "MPPSC",
    hrefHi: "/mppsc/previous-year-papers",
    hrefEn: "/en/mppsc/previous-year-papers",
    keywords: ["mppsc", "एमपीपीएससी", "pyq", "previous year", "question paper", "प्रारंभिक", "मुख्य"],
  },
];

/**
 * Executes a search query securely on the server with static page indexing
 * and Hindi-English synonym expansion.
 */
export async function searchArticles(
  query: string,
  locale: Locale,
  limit = 6,
): Promise<SearchHit[]> {
  try {
    const qLower = query.toLowerCase().trim();
    if (!qLower) return [];

    const isHi = locale === "hi";
    const expandedTokens = expandQueryTokens(qLower);

    // 1. Score static MPPSC syllabus & hub pages using synonym-expanded tokens
    const staticPageHits: Array<SearchHit & { score: number }> = [];
    for (const page of STATIC_SEARCH_PAGES) {
      const title = isHi ? page.titleHi : page.titleEn;
      const excerpt = isHi ? page.excerptHi : page.excerptEn;
      const haystack = `${title} ${excerpt} ${page.keywords.join(" ")}`.toLowerCase();

      let score = 0;
      for (const token of expandedTokens) {
        if (haystack.includes(token)) score += 1;
      }
      // Boost exact phrase or syllabus queries
      if (haystack.includes(qLower)) score += 3;

      if (score > 0) {
        staticPageHits.push({
          id: page.id,
          title,
          excerpt: stripHtml(excerpt),
          category: page.category,
          image: null,
          href: isHi ? page.hrefHi : page.hrefEn,
          score,
        });
      }
    }
    staticPageHits.sort((a, b) => b.score - a.score);

    // 2. Search Sanity content (with HTML stripped)
    const repo = await getContentRepository();
    const primaryQuery = expandedTokens.find((t) => t !== qLower && /^[a-z0-9]+$/i.test(t)) || query;
    const [sanityPrimary, sanitySynonym] = await Promise.all([
      repo.search(query, locale, limit),
      primaryQuery !== query ? repo.search(primaryQuery, locale, 3) : Promise.resolve([]),
    ]);

    // 3. Search static courses fallback
    const courseHits: SearchHit[] = [];
    for (const course of coursesData) {
      const c = course as any;
      const title = stripHtml((isHi ? (c.titleHi || c.title) : (c.titleEn || c.title)) || "");
      const desc = stripHtml((isHi ? (c.description || c.descriptionEn) : (c.descriptionEn || c.description)) || "");

      const matchTitle = title.toLowerCase().includes(qLower);
      const matchDesc = desc.toLowerCase().includes(qLower);
      const matchSlug = course.slug.toLowerCase().includes(qLower);

      if (matchTitle || matchDesc || matchSlug) {
        const prefix = isHi ? "" : "/en";
        courseHits.push({
          id: course.id,
          title,
          excerpt: desc.length > 120 ? desc.substring(0, 120) + "..." : desc,
          category: course.category,
          image: course.image,
          href: `${prefix}/online-courses/${course.slug}`,
        });
      }
    }

    // 4. Merge and deduplicate by href: prioritize matched static syllabus pages first, then Sanity, then courses
    const seenHrefs = new Set<string>();
    const mergedHits: SearchHit[] = [];

    for (const hit of [...staticPageHits, ...sanityPrimary, ...sanitySynonym, ...courseHits]) {
      const cleanHit: SearchHit = {
        id: hit.id,
        title: stripHtml(hit.title),
        excerpt: hit.excerpt ? stripHtml(hit.excerpt) : undefined,
        category: hit.category,
        date: hit.date,
        image: hit.image,
        href: hit.href,
      };
      if (!seenHrefs.has(cleanHit.href)) {
        seenHrefs.add(cleanHit.href);
        mergedHits.push(cleanHit);
      }
    }

    return mergedHits.slice(0, limit);
  } catch (err) {
    console.error("Server search failed:", err);
    return [];
  }
}
