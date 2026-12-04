/**
 * Sanity-backed ContentRepository.
 *
 * - All GROQ queries live here.
 * - Bilingual projection: articles carry separate hi_/en_ field sets in Sanity.
 *   The query selects the requested locale's title/excerpt/body and always
 *   returns the *other* locale's slug for the language switcher's alternate.
 * - Raw Sanity documents are mapped to the domain types in `types.ts`, so the
 *   UI never imports Sanity-specific shapes.
 *
 * NOTE: Field names below assume the Sanity schema uses `title`, `excerpt`,
 * `body` for Hindi (default) and `titleEn`, `excerptEn`, `bodyEn` for English,
 * with a shared `slug`. Confirm these against your Studio schema; if they
 * differ, only this file changes.
 */

import { sanityFetch } from "@/lib/sanity/fetch";
import { imageUrl } from "@/lib/sanity/image";
import type { ContentRepository } from "@/lib/content/content-repository";
import type {
  Article,
  ArticleBlock,
  ArticleListItem,
  ArticleSection,
  ArticleSectionKind,
  Category,
  ListFilters,
  ListQuery,
  Paginated,
  TOCItem,
  Tag,
  MonthlyPDF,
  ExamNotification,
  ExamCalendar,
  GlobalFAQ,
  PYQ,
  HomeConfig,
  DownloadPageConfig,
  StaticPage,
  TestSeries,
  Publication,
  MediaRelease,
  SyllabusPage,
  ExamPage,
  FacultyProfile,
  Topper,
  TopperCopy,
  Ad,
  Faculty,
  OfflineBatch,
  OnlineCourse,
  TestSchedule,
  AboutPageConfig,
  NcertBook,
  HomeNotice,
} from "@/lib/content/types";
import type { Locale } from "@/lib/i18n/locales";
import { defaultLocale, localePrefix } from "@/lib/i18n/locales";
import type { SearchHit } from "@/lib/search/algolia";
import type { AdConfig } from "@/data/ads";

const REVALIDATE = 3600; // 1h ISR background fallback — on-demand revalidation via Sanity webhook handles instant updates

/** Sanity document types that carry article-like content (body, author, etc.). */
const ARTICLE_TYPES = ["currentAffairs", "article", "editorial", "blog", "weekly", "monthly", "staticGk"];

/* ─── Raw Sanity shapes (internal) ───────────────────────────────────── */

interface RawCategory {
  _id: string;
  slug: { current: string };
  title: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  color?: { hex: string };
  icon?: string;
}
interface RawTag {
  _id: string;
  slug: { current: string };
  name: string;
}
interface RawAuthor {
  _id: string;
  name: string;
  slug: { current: string };
  bio?: string;
  role?: string;
  avatar?: { asset?: { _ref: string } };
}
interface RawImage {
  asset?: { _ref: string };
  alt?: string;
  caption?: string;
  credit?: string;
}
interface RawArticleCard {
  _id: string;
  slug: { current: string };
  title: string;
  titleEn?: string;
  excerpt: string;
  excerptEn?: string;
  publishedAt: string;
  readingTime?: number;
  featuredImage?: RawImage;
  category?: RawCategory;
  author?: RawAuthor;
  tags?: RawTag[];
  syllabus?: string[];
  mppscSyllabusUnit?: string;
  _type: string;
}

/* ─── GROQ fragments (reused across queries) ─────────────────────────── */

const categoryProjection = `{
  _id,
  "slug": slug.current,
  title,
  titleEn,
  description,
  descriptionEn,
  "color": coalesce(color.hex, color),
  icon
}`;

const tagProjection = `{ _id, "slug": slug.current, name }`;

const authorProjection = `{
  _id, name, "slug": slug.current, bio, role,
  "avatar": avatar.asset._ref
}`;

const featuredImageProjection = `{
  "assetRef": asset._ref,
  "url": coalesce(asset->url, url),
  alt, caption, credit
}`;

/** Card projection. Selects the requested locale's text fields. */
function cardProjection(locale: Locale): string {
  const isHi = locale === "hi";
  return `{
    _id,
    "slug": slug.current,
    "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
    "excerpt": ${isHi ? "coalesce(excerpt, excerptEn)" : "coalesce(excerptEn, excerpt)"},
    "date": coalesce(ca_date, string::split(publishedAt, "T")[0]),
    "ca_date": ca_date,
    publishedAt,
    readingTime,
    "featuredImage": coalesce(featuredImage, mainImage) ${featuredImageProjection},
    "category": category-> ${categoryProjection},
    "author": author-> ${authorProjection},
    "tags": tags[]-> ${tagProjection},
    syllabus,
    mppscSyllabusUnit,
    _type
  }`;
}

function getSlug(slug: any): string {
  if (!slug) return "";
  if (typeof slug === "string") return slug;
  if (typeof slug === "object" && slug.current) return slug.current;
  return "";
}

/* ─── Mapping helpers ────────────────────────────────────────────────── */

function mapCategory(c: any, locale: Locale): Category | undefined {
  if (!c) return undefined;
  if (typeof c === "string") return { id: c, slug: c, title: c, titleEn: c, description: c, descriptionEn: c };
  return {
    id: c._id ?? "",
    slug: getSlug(c.slug ?? c._id),
    title: (locale === "hi" ? c.title : c.titleEn) ?? c.title ?? "",
    titleEn: c.titleEn ?? c.title,
    description: (locale === "hi" ? c.description : c.descriptionEn) ?? c.description,
    descriptionEn: c.descriptionEn,
  };
}

function mapTag(t: any): Tag {
  if (!t) return { id: "", slug: "", name: "" };
  if (typeof t === "string") return { id: t, slug: t, name: t };
  return { id: t._id ?? "", slug: getSlug(t.slug ?? t._id), name: t.name ?? "" };
}

function mapMCQs(mcqs: any[] | undefined, locale: Locale): Article["mcqs"] {
  if (!Array.isArray(mcqs)) return undefined;
  const isEn = locale === "en";
  return mcqs.map((m) => {
    const qEn = m.questionEn && String(m.questionEn).trim() ? m.questionEn : undefined;
    const qHi = m.question && String(m.question).trim() ? m.question : undefined;
    const optEn = Array.isArray(m.optionsEn) && m.optionsEn.length > 0 ? m.optionsEn : undefined;
    const optHi = Array.isArray(m.options) && m.options.length > 0 ? m.options : undefined;
    const expEn = m.explanationEn && String(m.explanationEn).trim() ? m.explanationEn : undefined;
    const expHi = m.explanation && String(m.explanation).trim() ? m.explanation : undefined;

    return {
      question: (isEn ? (qEn ?? qHi) : (qHi ?? qEn)) ?? "",
      options: (isEn ? (optEn ?? optHi) : (optHi ?? optEn)) ?? [],
      correctIndex: typeof m.correctIndex === "number" ? m.correctIndex : 0,
      explanation: isEn ? (expEn ?? expHi) : (expHi ?? expEn),
    };
  });
}

function mapFAQs(faqs: any[] | undefined, locale: Locale): Article["faqs"] {
  if (!Array.isArray(faqs)) return undefined;
  const isEn = locale === "en";
  return faqs.map((f) => {
    const qEn = f.questionEn && String(f.questionEn).trim() ? f.questionEn : undefined;
    const qHi = f.question && String(f.question).trim() ? f.question : undefined;
    const aEn = f.answerEn && String(f.answerEn).trim() ? f.answerEn : undefined;
    const aHi = f.answer && String(f.answer).trim() ? f.answer : undefined;

    return {
      question: (isEn ? (qEn ?? qHi) : (qHi ?? qEn)) ?? "",
      answer: (isEn ? (aEn ?? aHi) : (aHi ?? aEn)) ?? "",
    };
  });
}

function parseAssetDimensions(ref: string | undefined): { width?: number; height?: number } {
  if (!ref) return {};
  const match = ref.match(/-([0-9]+)x([0-9]+)-/);
  if (match) {
    const width = parseInt(match[1], 10);
    const height = parseInt(match[2], 10);
    if (!isNaN(width) && !isNaN(height)) {
      return { width, height };
    }
  }
  return {};
}

function mapImage(img?: RawImage | string | any, locale?: Locale) {
  const defaultImg = {
    url: "/default-cover.png",
    alt: "Aakar IAS",
    caption: undefined,
    credit: undefined,
    width: 1200,
    height: 675,
  };

  if (!img) return defaultImg;

  const isEn = locale === "en";
  const directUrl = typeof img === "string" ? img : (img as any)?.url;
  
  if (directUrl && typeof directUrl === "string" && directUrl.trim().length > 0) {
    const caption = typeof img === "object" ? ((isEn ? (img as any)?.captionEn : (img as any)?.caption) || (img as any)?.caption || (img as any)?.captionEn) : undefined;
    return {
      url: directUrl,
      alt: (typeof img === "object" ? img?.alt : undefined) || "Aakar IAS",
      caption,
      credit: typeof img === "object" ? img?.credit : undefined,
      width: 1200,
      height: 675,
    };
  }

  const ref = (img as any)?.assetRef ?? (img as any)?.asset?._ref;
  const url = imageUrl(ref, { width: 1600, quality: 80, format: "webp" });
  const dims = parseAssetDimensions(ref);
  if (!url) {
    return defaultImg;
  }
  const caption = (isEn ? (img as any)?.captionEn : (img as any)?.caption) || (img as any)?.caption || (img as any)?.captionEn;
  return {
    url,
    alt: (img as any)?.alt ?? "",
    caption,
    credit: (img as any)?.credit,
    ...dims,
  };
}

function articleHref(slug: string, _type: string, locale: Locale): string {
  const prefix = localePrefix(locale);
  if (_type === "onlineCourse") {
    return `${prefix}/online-courses/${slug}`;
  }
  if (slug.includes("mppsc-mains-geography") || slug.includes("bharat-ka-bhautik-bhugol") || slug.startsWith("mppsc-notes-") || slug.includes("mppsc-notes")) {
    return `${prefix}/mppsc-notes/${slug}`;
  }
  // Map Sanity _type to route segment.
  const segment =
    _type === "editorial"
      ? "editorial"
      : _type === "blog"
        ? "blog"
        : _type === "weekly"
          ? "weekly"
          : _type === "monthly"
            ? "monthly"
            : _type === "staticGk"
              ? "general-awareness"
              : "current-affairs";
  return `${prefix}/${segment}/${slug}`;
}

function mapCard(raw: any, locale: Locale): ArticleListItem {
  if (!raw) return {} as any;
  const slug = getSlug(raw.slug);
  const isEn = locale === "en";
  const rawTitle = (isEn ? raw.titleEn : raw.title) ?? raw.title ?? raw.titleEn ?? "Untitled";
  const rawExcerpt = (isEn ? raw.excerptEn : raw.excerpt) ?? raw.excerpt ?? raw.excerptEn ?? "";
  const cleanStr = (s: string) => (typeof s === "string" ? s.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "").trim() : s);
  const title = cleanStr(rawTitle);
  const excerpt = cleanStr(rawExcerpt);
  let rawImage = raw.featuredImage || raw.mainImage;

  // Fallback overrides — only if Sanity has no image
  if (!rawImage) {
    if (slug === "commonwealth-games-2026-updates-india-medal-tally") {
      rawImage = {
        url: "/images/blog/cwg_2026_india_medals_tally_banner.png",
        alt: "कॉमनवेल्थ गेम्स 2026 मेडल टैली: भारत के 39 पदक - 13 स्वर्ण, 17 रजत, 9 कांस्य | CWG 2026 India Medal Tally",
      };
    } else if (slug === "harsh-singh-biography-cwg-2026-gold-medal-judo") {
      rawImage = {
        url: "/images/blog/harsh_singh_cwg_2026_flag.jpg",
        alt: "हर्ष सिंह तिरंगे के साथ कॉमनवेल्थ गेम्स 2026 जूडो स्वर्ण पदक का जश्न मनाते हुए (Harsh Singh holding Indian Flag CWG 2026 Gold Medal)",
      };
    } else if (slug === "neeraj-chopra-javelin-records-cwg-2026-silver-medal-biography") {
      rawImage = {
        url: "/images/blog/neeraj_chopra_roar_olympic_celebration.png",
        alt: "नीरज चोपड़ा टोक्यो ओलंपिक में स्वर्ण पदक जीत का जश्न मनाते हुए (Neeraj Chopra Olympic Gold Medal Celebration)",
      };
    } else if (slug === "asmita-dey-biography-cwg-2026-gold-medal-judo") {
      rawImage = {
        url: "/images/blog/asmita_dey_cwg_2026_gold_flag_celebration.png",
        alt: "अस्मिता डे कॉमनवेल्थ गेम्स 2026 में स्वर्ण पदक जीतकर तिरंगे के साथ जश्न मनाते हुए (Asmita Dey Gold Medal CWG 2026)",
      };
    } else if (slug === "preeti-pawar-biography-cwg-2026-gold-medal-boxing") {
      rawImage = {
        url: "/images/blog/preeti_pawar_cwg_2026_gold_victory.png",
        alt: "प्रीति पवार कॉमनवेल्थ गेम्स 2026 मुक्केबाजी स्वर्ण पदक जीत - Preeti Pawar CWG 2026 Gold Medal",
      };
    } else if (slug === "disaster-management-amendment-act-2025-mppsc-upsc-notes") {
      rawImage = {
        url: "/images/blog/disaster-management-amendment-act-2025.png",
        alt: "Disaster Management Amendment Act 2025 NDRF Rescue Operations India MPPSC UPSC Notes",
      };
    } else if (slug === "yamini-maurya-biography-cwg-2026-silver-medal-judo") {
      rawImage = {
        url: "/images/blog/yamini_maurya_cwg_2026_silver_banner.png",
        alt: "मध्यप्रदेश की बेटी यामिनी मौर्य ने रचा इतिहास! कॉमनवेल्थ गेम्स 2026 जूडो 57kg में जीता रजत पदक - सागर जिले, मध्यप्रदेश",
      };
    } else if (slug.includes("ramsar")) {
      rawImage = {
        url: "/images/blog/ramsar_sites_india_2026_banner.png",
        alt: "भारत में रामसर स्थल 2026: राज्यवार सूची, कुल 101 स्थल, 101वाँ स्थल ग्लाव झील, मानदंड, मोंट्रेक्स रिकॉर्ड व नवीनतम विवरण | Ramsar Sites in India 2026",
      };
    }
  }

  return {
    id: raw._id ?? "",
    slug,
    title,
    excerpt,
    date: raw.date ?? raw.publishedAt ?? "",
    ca_date: raw.ca_date,
    readingTime: raw.readingTime,
    featuredImage: mapImage(rawImage),
    category: mapCategory(raw.category, locale),
    author: (raw.author && typeof raw.author === "object" && raw.author.name)
      ? {
          name: raw.author.name,
          slug: getSlug(raw.author.slug),
          avatar: raw.author.avatar
            ? (typeof raw.author.avatar === "string"
              ? (raw.author.avatar.startsWith("/") || raw.author.avatar.startsWith("http") ? raw.author.avatar : imageUrl(raw.author.avatar, { width: 300, height: 300, fit: "crop", quality: 90 }))
              : imageUrl(raw.author.avatar?.asset?._ref, { width: 300, height: 300, fit: "crop", quality: 90 }))
            : "/images/authors/aakar-ias-team.png",
        }
      : {
          name: "Aakar IAS Team",
          slug: "aakar-ias-team",
          avatar: "/images/authors/aakar-ias-team.png",
        },
    tags: raw.tags?.filter(Boolean).map(mapTag),
    locale,
    href: articleHref(slug, raw._type, locale),
    syllabus: raw.syllabus,
    mppscSyllabusUnit: raw.mppscSyllabusUnit,
    type: raw._type,
  };
}

/* ─── Body mapping: Portable Text -> ArticleBlock[] + TOC ────────────── */

/**
 * Maps a Sanity Portable Text array to our ArticleBlock[] and derives the TOC.
 * If your Sanity schema stores body as raw Portable Text, pass it here. If you
 * store structured sections instead, see mapSections below.
 */
function mapPortableTextToBlocks(
  blocks: Array<Record<string, unknown>> | undefined,
  locale?: Locale,
): { blocks: ArticleBlock[]; toc: TOCItem[] } {
  const out: ArticleBlock[] = [];
  const toc: TOCItem[] = [];
  if (!Array.isArray(blocks)) return { blocks: out, toc };

  const isEn = locale === "en";

  // Helper: extract text from children, preserving bold marks and markDefs links
  function extractText(
    children: Array<{ text?: string; textEn?: string; marks?: string[] }> | undefined,
    markDefs?: Array<Record<string, any>>
  ): string {
    const markMap = new Map<string, string>();
    if (Array.isArray(markDefs)) {
      for (const m of markDefs) {
        if (m._key && (m.href || m.url)) {
          markMap.set(m._key, (m.href || m.url) as string);
        }
      }
    }

    return (
      children
        ?.map((c) => {
          const textEnVal = c.textEn && c.textEn.trim() ? c.textEn : undefined;
          const textVal = c.text && c.text.trim() ? c.text : undefined;
          const t = (isEn ? (textEnVal ?? textVal) : (textVal ?? textEnVal)) ?? "";
          if (!t) return "";
          const marks = c.marks ?? [];
          const isBold = marks.includes("strong");

          let linkUrl: string | undefined = undefined;
          for (const m of marks) {
            if (markMap.has(m)) {
              linkUrl = markMap.get(m);
              break;
            }
          }

          let formatted = isBold ? `**${t}**` : t;
          if (linkUrl) {
            formatted = isBold ? `[**${t}**](${linkUrl})` : `[${t}](${linkUrl})`;
          }
          return formatted;
        })
        .join("") ?? ""
    );
  }

  function cleanInvisibleChars(str: string): string {
    if (!str) return "";
    return str.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "").trim();
  }

  // Helper: detect if text starts with a bullet, hyphen, dash, or numbered prefix
  function parseBulletItem(rawText: string): { isBullet: boolean; isOrdered: boolean; cleanText: string } {
    const text = cleanInvisibleChars(rawText);
    // Detect • or * prefix (excluding double asterisk ** bold tags)
    if (text.startsWith("•") || (text.startsWith("*") && !text.startsWith("**"))) {
      const clean = text.replace(/^[•*]\s*/, "").trim();
      return { isBullet: true, isOrdered: false, cleanText: clean };
    }
    // Detect - or – or — prefix
    if (text.startsWith("- ") || text.startsWith("– ") || text.startsWith("— ") || /^[-–—]\s+/.test(text)) {
      const clean = text.replace(/^[-–—]\s*/, "").trim();
      return { isBullet: true, isOrdered: false, cleanText: clean };
    }
    // Detect numbered prefix like "1. ", "2. ", "1) ", "2) "
    const numMatch = text.match(/^(\d+)[.\)]\s+(.+)/);
    if (numMatch) {
      return { isBullet: true, isOrdered: true, cleanText: numMatch[2] };
    }
    return { isBullet: false, isOrdered: false, cleanText: text };
  }

  // Helper: auto-bold the title portion (before first colon) in a list item
  function autoBoldTitle(text: string): string {
    // If already has bold marks, skip
    if (text.includes("**")) return text;
    // Find first colon followed by a space
    const colonIdx = text.indexOf(": ");
    if (colonIdx > 0 && colonIdx < 80) {
      const title = text.substring(0, colonIdx);
      // If the title portion contains an unclosed bracket '[', skip auto-bolding to prevent breaking markdown links.
      if (title.includes("[") && !title.includes("]")) {
        return text;
      }
      const rest = text.substring(colonIdx);
      return `**${title}**${rest}`;
    }
    return text;
  }

  // Temporary list accumulator
  let pendingListItems: string[] = [];
  let pendingOrdered = false;

  function flushList() {
    if (pendingListItems.length > 0) {
      out.push({ type: "list", ordered: pendingOrdered, items: [...pendingListItems] });
      pendingListItems = [];
    }
  }

  for (const b of blocks) {
    const btype = b._type as string | undefined;
    if (btype === "block") {
      const blockStyle = (b.style as string) ?? "normal";
      const children = b.children as Array<{ text?: string; marks?: string[] }> | undefined;
      const markDefs = b.markDefs as Array<Record<string, any>> | undefined;
      const text = extractText(children, markDefs);

      if (blockStyle === "normal") {
        const cleanTextStr = cleanInvisibleChars(text);
        const rawSubLines = cleanTextStr.includes("•") || cleanTextStr.includes("\n")
          ? cleanTextStr
              .split(/(?:\r?\n|(?=•))/g)
              .map((l) => cleanInvisibleChars(l))
              .filter(Boolean)
          : [cleanTextStr];

        for (const line of rawSubLines) {
          if (line.startsWith("### ") || line.startsWith("## ")) {
            flushList();
            const level = line.startsWith("## ") ? 2 : 3;
            const plainText = line.replace(/^#{2,3}\s+/, "").replace(/\*\*/g, "").trim();
            const id = slugify(plainText);
            out.push({ type: "heading", level, text: plainText, id });
            toc.push({ id, text: plainText, level });
          } else {
            const { isBullet, isOrdered, cleanText } = parseBulletItem(line);
            if (isBullet) {
              // If switching from ordered to unordered or vice versa, flush first
              if (pendingListItems.length > 0 && pendingOrdered !== isOrdered) {
                flushList();
              }
              pendingOrdered = isOrdered;
              pendingListItems.push(autoBoldTitle(cleanText));
            } else {
              flushList();
              out.push({ type: "paragraph", text: line });
            }
          }
        }
      } else if (blockStyle === "h2" || blockStyle === "h3") {
        flushList();
        const plainText = cleanInvisibleChars(text.replace(/\*\*/g, ""));
        const id = slugify(plainText);
        out.push({ type: "heading", level: blockStyle === "h2" ? 2 : 3, text: plainText, id });
        toc.push({ id, text: plainText, level: blockStyle === "h2" ? 2 : 3 });
      } else if (blockStyle === "blockquote") {
        flushList();
        out.push({ type: "quote", text });
      }
    } else if (btype === "image") {
      flushList();
      const img = mapImage(b as unknown as RawImage, locale);
      if (img) out.push({ type: "image", image: img });
    } else if (btype === "table") {
      flushList();
      const rawTable = (b.table ?? b) as any;
      if (rawTable) {
        let headers: string[] = Array.isArray(rawTable.headers) ? rawTable.headers : [];
        let rows: string[][] = Array.isArray(rawTable.rows) ? rawTable.rows : [];
        
        if (headers.length === 0 && Array.isArray(rawTable.rows) && rawTable.rows.length > 0 && (rawTable.rows[0] as any)?.cells) {
          const allRows = rawTable.rows.map((r: any) => Array.isArray(r.cells) ? r.cells : []);
          headers = allRows[0] || [];
          rows = allRows.slice(1);
        }

        const cleanStr = (s: string) => (typeof s === "string" ? s.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "") : s);
        if (isEn && rawTable.headersEn) headers = rawTable.headersEn;
        if (isEn && rawTable.rowsEn) rows = rawTable.rowsEn;
        headers = headers.map(cleanStr);
        rows = rows.map((row) => (Array.isArray(row) ? row.map(cleanStr) : row));
        const caption = cleanStr((isEn ? rawTable.captionEn : rawTable.caption) || rawTable.caption || rawTable.captionEn || (b.caption as string));

        out.push({
          type: "table",
          table: {
            caption,
            headers,
            rows,
          },
        });
      }
    } else if (btype === "facts") {
      flushList();
      const items = Array.isArray(b.items) ? (b.items as any[]) : [];
      out.push({
        type: "facts",
        items: items.map((it: any) => ({
          label: (isEn ? (it.labelEn || it.titleEn) : undefined) || it.label || it.title || it.labelEn || it.titleEn || "",
          value: (isEn ? (it.valueEn || it.descriptionEn) : undefined) || it.value || it.description || it.valueEn || it.descriptionEn || "",
        })),
      });
    }
  }

  // Flush any remaining list items
  flushList();

  return { blocks: out, toc };
}

function slugify(s: string): string {
  const clean = s.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "");
  const slugified = clean
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
  return slugified || "sec-" + Math.random().toString(36).substring(2, 9);
}

/** Maps structured sections (whyInNews, background, …) if present. */
function mapSections(
  rawSections: Array<Record<string, unknown>> | undefined,
  locale: Locale,
): { sections: ArticleSection[]; toc: TOCItem[] } {
  const sections: ArticleSection[] = [];
  const toc: TOCItem[] = [];
  if (!Array.isArray(rawSections)) return { sections, toc };

  for (const s of rawSections) {
    const kind = (s.kind as ArticleSectionKind) ?? "keyHighlights";
    const titleField = locale === "hi" ? "title" : "titleEn";
    const bodyField = locale === "hi" ? "body" : "bodyEn";
    const rawTitle = (s[titleField] as string) ?? (s.title as string) ?? kind;
    const title = typeof rawTitle === "string"
      ? rawTitle.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "").trim()
      : rawTitle;
    const body = s[bodyField] ?? s.body;
    const { blocks, toc: subToc } = mapPortableTextToBlocks(
      body as Array<Record<string, unknown>>,
      locale,
    );
    const id = slugify(title);
    toc.push({ id, text: title, level: 2 });
    toc.push(...subToc.map((t) => ({ ...t, level: t.level + 1 })));
    sections.push({ id, kind, title, blocks });
  }
  return { sections, toc };
}

/* ─── Repository implementation ──────────────────────────────────────── */

export class SanityRepository implements ContentRepository {
  async getArticle(slug: string, locale: Locale): Promise<Article | null> {
    const isHi = locale === "hi";
    const query = `*[
      _type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}] &&
      (slug.current == $slug || $slug match slug.current + "*") &&
      !(_id in path("drafts.**"))
    ] | order(_updatedAt desc)[0]{
      _id,
      _type,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      "excerpt": ${isHi ? "coalesce(excerpt, excerptEn)" : "coalesce(excerptEn, excerpt)"},
      "body": ${isHi ? "body" : "coalesce(bodyEn, body)"},
      "sections": sections,
      publishedAt,
      updatedAt,
      readingTime,
      keywords,
      "featuredImage": coalesce(featuredImage, mainImage) ${featuredImageProjection},
      "category": category-> ${categoryProjection},
      "author": author-> ${authorProjection},
      "tags": tags[]-> ${tagProjection},
      syllabus,
      mppscSyllabusUnit,
      "mcqs": mcqs[]{
        "question": ${isHi ? "coalesce(question, questionEn)" : "coalesce(questionEn, question)"},
        "options": ${isHi ? "coalesce(options, optionsEn)" : "coalesce(optionsEn, options)"},
        correctIndex,
        "explanation": ${isHi ? "coalesce(explanation, explanationEn)" : "coalesce(explanationEn, explanation)"}
      },
      "faqs": faqs[]{
        "question": ${isHi ? "coalesce(question, questionEn)" : "coalesce(questionEn, question)"},
        "answer": ${isHi ? "coalesce(answer, answerEn)" : "coalesce(answerEn, answer)"}
      },
      "sources": sources[]{ label, "url": url },
      "nextArticle": nextArticle-> {
        _type,
        "slug": slug.current,
        "title": coalesce(title, titleEn)
      },
      "relatedTags": *[
        _type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}] &&
        _id != ^._id &&
        count(tags[_ref in ^.tags[]._ref]) > 0
      ] | order(publishedAt desc) [0...10] ${cardProjection(locale)},
      "relatedCategory": *[
        _type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}] &&
        _id != ^._id &&
        category._ref == ^.category._ref
      ] | order(publishedAt desc) [0...10] ${cardProjection(locale)},
      "latestArticles": *[
        _type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}] &&
        _id != ^._id
      ] | order(publishedAt desc) [0...10] ${cardProjection(locale)}
    }`;

    let raw = await sanityFetch<Record<string, unknown> | null>({
      query,
      params: { slug },
      revalidate: REVALIDATE,
      tags: ["articles", "staticGk", "currentAffairs", `article:${slug}`],
    });
    const mergeWithOverride = (overrideData: Record<string, unknown>) => {
      if (!raw) return overrideData;
      return {
        ...overrideData,
        ...raw,
        body: (Array.isArray(raw.body) && raw.body.length > 0) ? raw.body : overrideData.body,
        bodyEn: (Array.isArray(raw.bodyEn) && raw.bodyEn.length > 0) ? raw.bodyEn : overrideData.bodyEn,
        faqs: (Array.isArray(raw.faqs) && raw.faqs.length > 0) ? raw.faqs : overrideData.faqs,
        mcqs: (Array.isArray(raw.mcqs) && raw.mcqs.length > 0) ? raw.mcqs : overrideData.mcqs,
        featuredImage: raw.featuredImage || raw.mainImage || overrideData.featuredImage,
      };
    };

    if (slug === "commonwealth-games-2026-updates-india-medal-tally") {
      const { cwg2026ArticleData } = await import("@/data/cwg-2026-article-override");
      raw = mergeWithOverride(cwg2026ArticleData);
    }
    if (slug === "yamini-maurya-biography-cwg-2026-silver-medal-judo") {
      const { yaminiMauryaArticleData } = await import("@/data/yamini-maurya-article-override");
      raw = mergeWithOverride(yaminiMauryaArticleData);
    }
    if (slug === "asmita-dey-biography-cwg-2026-gold-medal-judo") {
      const { asmitaDeyArticleData } = await import("@/data/asmita-dey-article-override");
      raw = mergeWithOverride(asmitaDeyArticleData);
    }
    if (slug === "preeti-pawar-biography-cwg-2026-gold-medal-boxing") {
      const { preetiPawarArticleData } = await import("@/data/preeti-pawar-article-override");
      raw = mergeWithOverride(preetiPawarArticleData);
    }
    if (slug === "jaismine-lamboria-biography-world-boxing-championship-cwg-2026-gold-medal") {
      const { jaismineLamboriaArticleData } = await import("@/data/jaismine-lamboria-article-override");
      raw = mergeWithOverride(jaismineLamboriaArticleData);
    }
    if (slug === "soman-rana-biography-cwg-2026-gold-medal-para-shot-put") {
      const { somanRanaArticleData } = await import("@/data/soman-rana-article-override");
      raw = mergeWithOverride(somanRanaArticleData);
    }
    if (slug === "sakshi-choudhary-biography-cwg-2026-gold-medal-boxing") {
      const { sakshiChoudharyArticleData } = await import("@/data/sakshi-choudhary-article-override");
      raw = mergeWithOverride(sakshiChoudharyArticleData);
    }
    if (slug === "priya-ghanghas-biography-cwg-2026-gold-medal-boxing") {
      const { priyaGhanghasArticleData } = await import("@/data/priya-ghanghas-article-override");
      raw = mergeWithOverride(priyaGhanghasArticleData);
    }
    if (slug === "arundhati-choudhary-biography-cwg-2026-gold-medal-boxing") {
      const { arundhatiChoudharyArticleData } = await import("@/data/arundhati-choudhary-article-override");
      raw = mergeWithOverride(arundhatiChoudharyArticleData);
    }
    if (slug === "sachin-siwach-biography-cwg-2026-gold-medal-boxing") {
      const { sachinSiwachArticleData } = await import("@/data/sachin-siwach-article-override");
      raw = mergeWithOverride(sachinSiwachArticleData);
    }
    if (slug === "ankush-panghal-biography-cwg-2026-gold-medal-boxing") {
      const { ankushPanghalArticleData } = await import("@/data/ankush-panghal-article-override");
      raw = mergeWithOverride(ankushPanghalArticleData);
    }
    if (slug === "harsh-singh-biography-cwg-2026-gold-medal-judo") {
      const { harshSinghArticleData } = await import("@/data/harsh-singh-article-override");
      raw = mergeWithOverride(harshSinghArticleData);
    }
    if (slug === "neeraj-chopra-javelin-records-cwg-2026-silver-medal-biography") {
      const { neerajChopraArticleData } = await import("@/data/neeraj-chopra-article-override");
      raw = mergeWithOverride(neerajChopraArticleData);
    }
    if (slug === "dilip-gavit-biography-cwg-2026-gold-medal-para-athletics") {
      const { dilipGavitArticleData } = await import("@/data/dilip-gavit-article-override");
      raw = mergeWithOverride(dilipGavitArticleData);
    }
    if (slug === "highest-civilian-awards-padma-awards-mppsc-upsc-notes") {
      const { civilianAwardsArticleData } = await import("@/data/awards-articles-override");
      raw = mergeWithOverride(civilianAwardsArticleData);
    }
    if (slug === "bharat-ratna-awardees-list-mppsc-upsc-notes") {
      const { bharatRatnaDedicatedArticleData } = await import("@/data/awards-articles-override");
      raw = mergeWithOverride(bharatRatnaDedicatedArticleData);
    }
    if (slug === "mp-state-awards-tansen-kalidas-kabir-samman-mppsc-notes") {
      const { civilianAwardsArticleData } = await import("@/data/awards-articles-override");
      raw = mergeWithOverride(civilianAwardsArticleData);
    }
    if (slug === "disaster-management-amendment-act-2025-mppsc-upsc-notes") {
      raw = {
        ...(raw || {}),
        featuredImage: raw?.featuredImage || raw?.mainImage || {
          url: "/images/blog/disaster-management-amendment-act-2025.png",
          alt: "Disaster Management Amendment Act 2025 NDRF Rescue Operations India MPPSC UPSC Notes",
        },
      };
    }
    if (slug.includes("ramsar")) {
      raw = {
        ...(raw || {}),
        featuredImage: {
          url: "/images/blog/ramsar_sites_india_2026_banner.png",
          alt: "भारत में रामसर स्थल 2026: राज्यवार सूची, कुल 101 स्थल, 101वाँ स्थल ग्लाव झील | Ramsar Sites in India 2026",
          caption: "भारत में रामसर स्थल 2026 (101वाँ स्थल: ग्लाव झील, अरुणाचल प्रदेश)",
        },
      };
    }
    if (!raw) return null;

    const { sections, toc: sectionToc } = mapSections(
      raw.sections as Array<Record<string, unknown>>,
      locale,
    );
    const { blocks, toc: bodyToc } = sections.length > 0
      ? { blocks: [], toc: [] }
      : mapPortableTextToBlocks(
          raw.body as Array<Record<string, unknown>>,
          locale,
        );
    if (blocks.length && !sections.some((s) => s.kind === "keyHighlights")) {
      sections.unshift({ id: "key-highlights", kind: "keyHighlights", title: "Key Highlights", blocks });
    }

    const slugStr = getSlug(raw.slug) || slug;
    const baseCard: ArticleListItem = {
      ...mapCard(
        {
          _id: raw._id as string,
          slug: { current: slugStr },
          title: raw.title as string,
          titleEn: raw.titleEn as string,
          excerpt: raw.excerpt as string,
          excerptEn: raw.excerptEn as string,
          publishedAt: raw.publishedAt as string,
          readingTime: raw.readingTime as number | undefined,
          featuredImage: raw.featuredImage as RawImage | undefined,
          category: raw.category as RawCategory | undefined,
          author: raw.author as RawAuthor | undefined,
          tags: raw.tags as RawTag[] | undefined,
          syllabus: raw.syllabus as string[] | undefined,
          mppscSyllabusUnit: raw.mppscSyllabusUnit as string | undefined,
          _type: raw._type || "staticGk",
        },
        locale,
      ),
      locale,
    };

    const rawRelatedTags = ((raw.relatedTags as RawArticleCard[]) ?? []).map((r) => mapCard(r, locale));
    const rawRelatedCategory = ((raw.relatedCategory as RawArticleCard[]) ?? []).map((r) => mapCard(r, locale));
    const rawLatest = ((raw.latestArticles as RawArticleCard[]) ?? []).map((r) => mapCard(r, locale));

    const getSlugStr = (val: any): string => {
      if (typeof val === "string") return val;
      if (val && typeof val === "object" && typeof val.current === "string") return val.current;
      return "";
    };

    const currentTitleKey = ((raw.title as string) || "").trim().toLowerCase();
    const currentSlugKey = getSlugStr(raw.slug).trim().toLowerCase();

    const seenKeys = new Set<string>([currentTitleKey, currentSlugKey]);
    const combined: ArticleListItem[] = [];

    const addIfUnique = (itemsList: ArticleListItem[]) => {
      for (const item of itemsList) {
        if (combined.length >= 3) break;
        if (!item || !item.title) continue;
        const titleKey = (typeof item.title === "string" ? item.title : "").trim().toLowerCase();
        const slugKey = getSlugStr(item.slug).trim().toLowerCase();
        if (!seenKeys.has(titleKey) && (!slugKey || !seenKeys.has(slugKey))) {
          seenKeys.add(titleKey);
          if (slugKey) seenKeys.add(slugKey);
          combined.push(item);
        }
      }
    };

    addIfUnique(rawRelatedTags);
    addIfUnique(rawRelatedCategory);
    addIfUnique(rawLatest);

    const related = combined.slice(0, 3);

    const nextRaw = raw.nextArticle as { _type: string; slug: string; title: string } | null;
    let nextArticle = nextRaw
      ? {
          title: typeof nextRaw.title === "string"
            ? nextRaw.title.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "").trim()
            : nextRaw.title,
          href: articleHref(nextRaw.slug, nextRaw._type, locale),
        }
      : null;

    // Manual verification helper: mock related article if not set in Sanity
    if (!nextArticle && slugStr === "pm-pranam-scheme") {
      nextArticle = {
        title: locale === "hi" 
          ? "प्रोजेक्ट 17A फ्रिगेट हिमगिरी" 
          : "Project 17A Frigate Himgiri",
        href: locale === "hi" 
          ? "/current-affairs/project-17a-ins-himgiri" 
          : "/en/current-affairs/project-17a-ins-himgiri",
      };
    }

    let finalToc = [...sectionToc, ...bodyToc];
    if (finalToc.length === 0 && sections.length > 0) {
      finalToc = sections.map((sec) => ({
        id: sec.id || slugify(sec.title),
        text: sec.title,
        level: 2,
      }));
    }

    return {
      ...baseCard,
      sections,
      tableOfContents: finalToc,
      mcqs: mapMCQs(raw.mcqs as any[], locale),
      faqs: mapFAQs(raw.faqs as any[], locale),
      sources: raw.sources as Article["sources"],
      keywords: raw.keywords as string[] | undefined,
      related,
      nextArticle,
      alternates: {
        hi: articleHref(slugStr, "currentAffairs", "hi"),
        en: articleHref(slugStr, "currentAffairs", "en"),
      },
    };
  }

  async listArticles(query: ListQuery): Promise<Paginated<ArticleListItem>> {
    const locale = query.locale ?? defaultLocale;
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.min(24, query.pageSize ?? 12);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const filters: string[] = [
      `_type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}]`,
      `!(_id in path("drafts.**"))`,
      `defined(publishedAt)`,
    ];
    if (query.category) filters.push(`(category->slug.current == $category || $category in tags[]->slug.current)`);
    if (query.tag) filters.push(`$tag in tags[]->slug.current`);
    // contentType maps to the Sanity _type for editorial/blog/weekly/monthly;
    // currentAffairs falls back to a generic listing.
    if (query.contentType) {
      if (query.contentType === "currentAffairs") {
        filters.push(`(_type == "currentAffairs" || _type == "daily")`);
      } else {
        filters.push(`_type == $contentType`);
      }
    } else {
      // Exclude staticGk, weekly, and monthly from standard feeds
      filters.push(`_type != "staticGk" && _type != "weekly" && _type != "monthly"`);
    }
    if (query.search)
      filters.push(`[title, titleEn, excerpt, excerptEn] match "*"+$search+"*"`);

    if (query.date) {
      filters.push(`coalesce(ca_date, string::split(publishedAt, "T")[0]) == $date`);
    } else {
      if (query.startDate) {
        filters.push(`coalesce(ca_date, string::split(publishedAt, "T")[0]) >= $startDate`);
      }
      if (query.endDate) {
        filters.push(`coalesce(ca_date, string::split(publishedAt, "T")[0]) <= $endDate`);
      }
    }

    const listQuery = `{
      "items": *[${filters.join(" && ")}] | order(coalesce(ca_date, string::split(publishedAt, "T")[0]) desc, publishedAt desc) [$start...$end] ${cardProjection(locale)},
      "total": count(*[${filters.join(" && ")}])
    }`;

    const raw = await sanityFetch<{ items: RawArticleCard[]; total: number }>({
      query: listQuery,
      params: {
        category: query.category,
        tag: query.tag,
        contentType: query.contentType,
        search: query.search,
        date: query.date,
        startDate: query.startDate,
        endDate: query.endDate,
        start,
        end,
      },
      revalidate: REVALIDATE,
      tags: ["articles"],
    });

    const rawItems = Array.isArray(raw?.items) ? raw.items : [];
    const totalCount = typeof raw?.total === "number" ? raw.total : 0;
    let items = rawItems.map((r) => {
      if (r?.slug?.current === "disaster-management-amendment-act-2025-mppsc-upsc-notes") {
        return mapCard({
          ...r,
          featuredImage: {
            url: "/images/blog/disaster-management-amendment-act-2025.png",
            alt: "Disaster Management Amendment Act 2025 NDRF Rescue Operations India MPPSC UPSC Notes",
          },
        }, locale);
      }
      return mapCard(r, locale);
    });

    if ((!query.contentType || query.contentType === "currentAffairs") && !query.tag && !query.category) {
      const { preetiPawarArticleData } = await import("@/data/preeti-pawar-article-override");
      const { jaismineLamboriaArticleData } = await import("@/data/jaismine-lamboria-article-override");
      const { sakshiChoudharyArticleData } = await import("@/data/sakshi-choudhary-article-override");
      const { priyaGhanghasArticleData } = await import("@/data/priya-ghanghas-article-override");
      const { arundhatiChoudharyArticleData } = await import("@/data/arundhati-choudhary-article-override");
      const { sachinSiwachArticleData } = await import("@/data/sachin-siwach-article-override");
      const { ankushPanghalArticleData } = await import("@/data/ankush-panghal-article-override");
      const { somanRanaArticleData } = await import("@/data/soman-rana-article-override");
      const { neerajChopraArticleData } = await import("@/data/neeraj-chopra-article-override");
      const { harshSinghArticleData } = await import("@/data/harsh-singh-article-override");
      const { asmitaDeyArticleData } = await import("@/data/asmita-dey-article-override");
      const { dilipGavitArticleData } = await import("@/data/dilip-gavit-article-override");
      const { cwg2026ArticleData } = await import("@/data/cwg-2026-article-override");
      const { yaminiMauryaArticleData } = await import("@/data/yamini-maurya-article-override");

      const preetiCard = mapCard(preetiPawarArticleData as any, locale);
      const jaismineCard = mapCard(jaismineLamboriaArticleData as any, locale);
      const sakshiCard = mapCard(sakshiChoudharyArticleData as any, locale);
      const priyaCard = mapCard(priyaGhanghasArticleData as any, locale);
      const arundhatiCard = mapCard(arundhatiChoudharyArticleData as any, locale);
      const sachinCard = mapCard(sachinSiwachArticleData as any, locale);
      const ankushCard = mapCard(ankushPanghalArticleData as any, locale);
      const somanCard = mapCard(somanRanaArticleData as any, locale);
      const neerajCard = mapCard(neerajChopraArticleData as any, locale);
      const harshCard = mapCard(harshSinghArticleData as any, locale);
      const asmitaCard = mapCard(asmitaDeyArticleData as any, locale);
      const dilipCard = mapCard(dilipGavitArticleData as any, locale);
      const cwgCard = mapCard(cwg2026ArticleData as any, locale);
      const yaminiCard = mapCard(yaminiMauryaArticleData as any, locale);

      const matchesDateFilter = (card: ArticleListItem) => {
        const cardDate = (card.ca_date || card.date || "").split("T")[0];
        if (query.date) return cardDate === query.date;
        if (query.startDate && cardDate < query.startDate) return false;
        if (query.endDate && cardDate > query.endDate) return false;
        return true;
      };

      const addOverrideCard = (card: ArticleListItem) => {
        if (matchesDateFilter(card) && !items.some((it) => it.slug === card.slug)) {
          items.unshift(card);
        }
      };

      addOverrideCard(ankushCard);
      addOverrideCard(sachinCard);
      addOverrideCard(arundhatiCard);
      addOverrideCard(priyaCard);
      addOverrideCard(sakshiCard);
      addOverrideCard(somanCard);
      addOverrideCard(jaismineCard);
      addOverrideCard(preetiCard);
      addOverrideCard(neerajCard);
      addOverrideCard(harshCard);
      addOverrideCard(asmitaCard);
      addOverrideCard(dilipCard);
      addOverrideCard(cwgCard);
      addOverrideCard(yaminiCard);

      // Sort items by publishedAt/date descending so the newest article (e.g. National Handloom Day) ranks first
      items.sort((a, b) => new Date(b.publishedAt || b.date || b.ca_date || 0).getTime() - new Date(a.publishedAt || a.date || a.ca_date || 0).getTime());
    }

    const isStaticGkQuery = query.contentType === "staticGk";
    const isAwardsCategory = query.category === "civilian-awards" || query.category === "mp-state-awards" || query.category === "awards";
    const isAwardsTag = query.tag === "awards" || query.tag === "civilian-awards" || query.tag === "mppsc";

    if (isStaticGkQuery || isAwardsCategory || isAwardsTag) {
      const { civilianAwardsArticleData, bharatRatnaDedicatedArticleData } = await import("@/data/awards-articles-override");
      const civCard = mapCard(civilianAwardsArticleData as any, locale);
      const ratnaCard = mapCard(bharatRatnaDedicatedArticleData as any, locale);

      if (ratnaCard?.slug && (!query.category || query.category === "civilian-awards") && !items.some((it) => it?.slug === ratnaCard.slug)) {
        items.unshift(ratnaCard);
      }
      if (civCard?.slug && (!query.category || query.category === "civilian-awards") && !items.some((it) => it?.slug === civCard.slug)) {
        items.unshift(civCard);
      }
    }

    // Deduplicate items by slug and normalized title topic to prevent duplicate cards for alias documents
    const seenKeys = new Set<string>();
    const dedupedItems: ArticleListItem[] = [];
    for (const item of items) {
      if (!item || !item.title) continue;
      // Clean hidden zero-width unicode characters
      const cleanTitle = item.title.replace(/[\u200B-\u200D\uFEFF\u00A0]/g, "").trim().toLowerCase();
      // Group similar titles (e.g., all Ramsar site variants) by core keyword if present
      let topicKey = cleanTitle;
      if (cleanTitle.includes("रामसर") || item.slug?.includes("ramsar")) {
        topicKey = "topic_ramsar_sites_2026";
      }
      const slugKey = item.slug ? item.slug.split("-")[0] + "_" + item.slug.split("-")[1] : cleanTitle;
      
      if (!seenKeys.has(topicKey)) {
        seenKeys.add(topicKey);
        dedupedItems.push(item);
      }
    }

    return {
      items: dedupedItems.slice(0, pageSize),
      page,
      pageSize,
      total: dedupedItems.length,
      totalPages: Math.max(1, Math.ceil(dedupedItems.length / pageSize)),
      hasMore: page * pageSize < dedupedItems.length,
    };
  }

  async getFeatured(
    locale: Locale,
    contentType?: string,
    limit = 5,
    tag?: string,
    category?: string,
  ): Promise<ArticleListItem[]> {
    const filters = [
      `_type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}]`,
      `!(_id in path("drafts.**"))`,
      `featured == true`,
      // Exclude staticGk from featured feed to prevent duplicates with currentAffairs
      `_type != "staticGk"`,
    ];
    if (contentType) filters.push(`_type == $contentType`);
    if (category) filters.push(`category->slug.current == $category`);
    if (tag) filters.push(`$tag in tags[]->slug.current`);

    const q = `*[ ${filters.join(" && ")} ] | order(publishedAt desc) [0...$limit] ${cardProjection(locale)}`;
    const raw = await sanityFetch<RawArticleCard[]>({
      query: q,
      params: { contentType, limit, tag, category },
      revalidate: REVALIDATE,
      tags: ["articles", "featured"],
    });
    const items = raw.map((r) => mapCard(r, locale));

    if (!contentType || contentType === "currentAffairs") {
      const { preetiPawarArticleData } = await import("@/data/preeti-pawar-article-override");
      const { jaismineLamboriaArticleData } = await import("@/data/jaismine-lamboria-article-override");
      const { somanRanaArticleData } = await import("@/data/soman-rana-article-override");
      const { neerajChopraArticleData } = await import("@/data/neeraj-chopra-article-override");
      const { harshSinghArticleData } = await import("@/data/harsh-singh-article-override");
      const { asmitaDeyArticleData } = await import("@/data/asmita-dey-article-override");
      const { dilipGavitArticleData } = await import("@/data/dilip-gavit-article-override");
      const { cwg2026ArticleData } = await import("@/data/cwg-2026-article-override");

      const preetiCard = mapCard(preetiPawarArticleData as any, locale);
      const jaismineCard = mapCard(jaismineLamboriaArticleData as any, locale);
      const somanCard = mapCard(somanRanaArticleData as any, locale);
      const neerajCard = mapCard(neerajChopraArticleData as any, locale);
      const harshCard = mapCard(harshSinghArticleData as any, locale);
      const asmitaCard = mapCard(asmitaDeyArticleData as any, locale);
      const dilipCard = mapCard(dilipGavitArticleData as any, locale);
      const cwgCard = mapCard(cwg2026ArticleData as any, locale);

      if (!items.some((it) => it.slug === somanCard.slug)) {
        items.unshift(somanCard);
      }
      if (!items.some((it) => it.slug === jaismineCard.slug)) {
        items.unshift(jaismineCard);
      }
      if (!items.some((it) => it.slug === preetiCard.slug)) {
        items.unshift(preetiCard);
      }
      if (!items.some((it) => it.slug === neerajCard.slug)) {
        items.unshift(neerajCard);
      }
      if (!items.some((it) => it.slug === harshCard.slug)) {
        items.unshift(harshCard);
      }
      if (!items.some((it) => it.slug === asmitaCard.slug)) {
        items.unshift(asmitaCard);
      }
      if (!items.some((it) => it.slug === dilipCard.slug)) {
        items.unshift(dilipCard);
      }
      if (!items.some((it) => it.slug === cwgCard.slug)) {
        items.unshift(cwgCard);
      }

      // Sort items by date descending so the newest featured article (e.g. National Handloom Day) ranks first
      items.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
    }
    return items.slice(0, limit);
  }

  async getPopular(
    locale: Locale,
    limit = 6,
    tag?: string,
    category?: string,
  ): Promise<ArticleListItem[]> {
    const filters = [
      `_type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}]`,
      `!(_id in path("drafts.**"))`,
      // Exclude staticGk from popular feed to prevent duplicates with currentAffairs
      `_type != "staticGk"`,
    ];
    if (category) filters.push(`category->slug.current == $category`);
    if (tag) filters.push(`$tag in tags[]->slug.current`);

    // Fetch extra to allow deduplication by title
    const fetchLimit = limit + 4;
    const q = `*[ ${filters.join(" && ")} ] | order(publishedAt desc) [0...$fetchLimit] ${cardProjection(locale)}`;
    const raw = await sanityFetch<RawArticleCard[]>({
      query: q,
      params: { fetchLimit, tag, category },
      revalidate: REVALIDATE,
      tags: ["articles", "popular"],
    });
    // Deduplicate by title (same article may exist in multiple _types)
    const seen = new Set<string>();
    const deduped: ArticleListItem[] = [];
    for (const r of raw) {
      const mapped = mapCard(r, locale);
      const key = mapped.title.trim().toLowerCase();
      seen.add(key);
      deduped.push(mapped);
      if (deduped.length >= limit) break;
    }

    const { preetiPawarArticleData } = await import("@/data/preeti-pawar-article-override");
    const { jaismineLamboriaArticleData } = await import("@/data/jaismine-lamboria-article-override");
    const { somanRanaArticleData } = await import("@/data/soman-rana-article-override");
    const { neerajChopraArticleData } = await import("@/data/neeraj-chopra-article-override");
    const { harshSinghArticleData } = await import("@/data/harsh-singh-article-override");
    const { asmitaDeyArticleData } = await import("@/data/asmita-dey-article-override");
    const { dilipGavitArticleData } = await import("@/data/dilip-gavit-article-override");
    const { cwg2026ArticleData } = await import("@/data/cwg-2026-article-override");

    const preetiCard = mapCard(preetiPawarArticleData as any, locale);
    const jaismineCard = mapCard(jaismineLamboriaArticleData as any, locale);
    const somanCard = mapCard(somanRanaArticleData as any, locale);
    const neerajCard = mapCard(neerajChopraArticleData as any, locale);
    const harshCard = mapCard(harshSinghArticleData as any, locale);
    const asmitaCard = mapCard(asmitaDeyArticleData as any, locale);
    const dilipCard = mapCard(dilipGavitArticleData as any, locale);
    const cwgCard = mapCard(cwg2026ArticleData as any, locale);

    if (!deduped.some((it) => it.slug === somanCard.slug)) {
      deduped.unshift(somanCard);
    }
    if (!deduped.some((it) => it.slug === preetiCard.slug)) {
      deduped.unshift(preetiCard);
    }
    if (!deduped.some((it) => it.slug === neerajCard.slug)) {
      deduped.unshift(neerajCard);
    }
    if (!deduped.some((it) => it.slug === harshCard.slug)) {
      deduped.unshift(harshCard);
    }
    if (!deduped.some((it) => it.slug === asmitaCard.slug)) {
      deduped.unshift(asmitaCard);
    }
    if (!deduped.some((it) => it.slug === dilipCard.slug)) {
      deduped.unshift(dilipCard);
    }
    if (!deduped.some((it) => it.slug === cwgCard.slug)) {
      deduped.unshift(cwgCard);
    }
    return deduped.slice(0, limit);
  }

  async getFilters(locale: Locale): Promise<ListFilters> {
    const [categories, tags] = await Promise.all([
      this.getCategories(locale),
      this.getTags(locale),
    ]);
    return { categories, tags };
  }

  async getCategories(locale: Locale): Promise<Category[]> {
    const q = `*[_type == "category"] | order(title asc) ${categoryProjection}`;
    const raw = await sanityFetch<RawCategory[]>({ query: q, tags: ["categories"] });
    return raw
      .map((c) => mapCategory(c, locale))
      .filter((c): c is Category => !!c && !!c.slug);
  }

  async getCategory(slug: string, locale: Locale): Promise<Category | null> {
    const q = `*[_type == "category" && slug.current == $slug][0] ${categoryProjection}`;
    const raw = await sanityFetch<RawCategory | null>({
      query: q,
      params: { slug },
      tags: ["categories"],
    });
    return mapCategory(raw, locale) ?? null;
  }

  async getTags(locale: Locale): Promise<Tag[]> {
    void locale;
    const q = `*[_type == "tag"] | order(name asc) ${tagProjection}`;
    const raw = await sanityFetch<RawTag[]>({ query: q, tags: ["tags"] });
    return raw.map(mapTag);
  }

  async getTag(slug: string, locale: Locale): Promise<Tag | null> {
    void locale;
    const q = `*[_type == "tag" && slug.current == $slug][0] ${tagProjection}`;
    const raw = await sanityFetch<RawTag | null>({
      query: q,
      params: { slug },
      tags: [`tag:${slug}`],
    });
    return raw ? mapTag(raw) : null;
  }

  async search(query: string, locale: Locale, limit = 8): Promise<SearchHit[]> {
    if (!query?.trim()) return [];
    const isHi = locale === "hi";
    const stripHtml = (s?: string) =>
      typeof s === "string"
        ? s.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
        : s;
    const q = `*[ _type in ["currentAffairs","staticGk","article","editorial","onlineCourse"] && !(_id in path("drafts.**")) &&
      [title, titleEn, titleHi, excerpt, excerptEn, description, descriptionHi, descriptionEn] match "*"+$query+"*"
    ] | order(publishedAt desc) [0...$limit] {
      "id": _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(titleHi, title, titleEn)" : "coalesce(titleEn, title, titleHi)"},
      "excerpt": ${isHi ? "coalesce(excerpt, excerptEn, descriptionHi, descriptionEn)" : "coalesce(excerptEn, excerpt, descriptionEn, descriptionHi)"},
      "category": coalesce(category->title, category),
      "date": coalesce(publishedAt, _createdAt),
      "featuredImage": coalesce(featuredImage, image) ${featuredImageProjection},
      _type
    }`;
    const raw = await sanityFetch<
      Array<{
        id: string;
        slug: string;
        title: string;
        excerpt?: string;
        category?: string;
        date?: string;
        featuredImage?: RawImage;
        _type: string;
      }>
    >({
      query: q,
      params: { query, limit },
      revalidate: 60,
      tags: ["search"],
    });
    return (raw || []).map((r) => ({
      id: r.id,
      title: stripHtml(r.title) || r.title,
      excerpt: stripHtml(r.excerpt),
      category: r.category,
      date: r.date,
      image: mapImage(r.featuredImage)?.url ?? null,
      href: articleHref(r.slug, r._type, locale),
    }));
  }

  async getAllSlugs(locale: Locale, contentType?: string): Promise<{ slug: string; type: string; updatedAt: string }[]> {
    void locale;
    // If a contentType is given, filter by that single _type; otherwise list
    // all content-bearing document types.
    const typeFilter = contentType
      ? `_type == $contentType`
      : `_type in [${ARTICLE_TYPES.map((t) => `"${t}"`).join(",")}]`;
    const q = `*[ ${typeFilter} && !(_id in path("drafts.**")) && defined(slug.current)] {
      "slug": slug.current,
      "type": _type,
      "updatedAt": coalesce(updatedAt, publishedAt)
    } | order(updatedAt desc)`;
    const slugs = await sanityFetch<
      { slug: string; type: string; updatedAt: string }[]
    >({ query: q, params: { contentType }, tags: ["articles"] });

    if (!slugs.some((s) => s.slug === "highest-civilian-awards-padma-awards-mppsc-upsc-notes")) {
      slugs.unshift({
        slug: "highest-civilian-awards-padma-awards-mppsc-upsc-notes",
        type: "staticGk",
        updatedAt: "2026-07-31T10:00:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "bharat-ratna-awardees-list-mppsc-upsc-notes")) {
      slugs.unshift({
        slug: "bharat-ratna-awardees-list-mppsc-upsc-notes",
        type: "staticGk",
        updatedAt: "2026-07-31T11:00:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "mp-state-awards-tansen-kalidas-kabir-samman-mppsc-notes")) {
      slugs.unshift({
        slug: "mp-state-awards-tansen-kalidas-kabir-samman-mppsc-notes",
        type: "staticGk",
        updatedAt: "2026-07-31T10:30:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "sakshi-choudhary-biography-cwg-2026-gold-medal-boxing")) {
      slugs.unshift({
        slug: "sakshi-choudhary-biography-cwg-2026-gold-medal-boxing",
        type: "currentAffairs",
        updatedAt: "2026-08-03T13:30:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "priya-ghanghas-biography-cwg-2026-gold-medal-boxing")) {
      slugs.unshift({
        slug: "priya-ghanghas-biography-cwg-2026-gold-medal-boxing",
        type: "currentAffairs",
        updatedAt: "2026-08-03T13:40:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "arundhati-choudhary-biography-cwg-2026-gold-medal-boxing")) {
      slugs.unshift({
        slug: "arundhati-choudhary-biography-cwg-2026-gold-medal-boxing",
        type: "currentAffairs",
        updatedAt: "2026-08-03T13:45:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "sachin-siwach-biography-cwg-2026-gold-medal-boxing")) {
      slugs.unshift({
        slug: "sachin-siwach-biography-cwg-2026-gold-medal-boxing",
        type: "currentAffairs",
        updatedAt: "2026-08-03T13:50:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "ankush-panghal-biography-cwg-2026-gold-medal-boxing")) {
      slugs.unshift({
        slug: "ankush-panghal-biography-cwg-2026-gold-medal-boxing",
        type: "currentAffairs",
        updatedAt: "2026-08-03T13:55:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "yamini-maurya-biography-cwg-2026-silver-medal-judo")) {
      slugs.unshift({
        slug: "yamini-maurya-biography-cwg-2026-silver-medal-judo",
        type: "currentAffairs",
        updatedAt: "2026-08-04T12:00:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "soman-rana-biography-cwg-2026-gold-medal-para-shot-put")) {
      slugs.unshift({
        slug: "soman-rana-biography-cwg-2026-gold-medal-para-shot-put",
        type: "currentAffairs",
        updatedAt: "2026-08-03T13:00:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "jaismine-lamboria-biography-world-boxing-championship-cwg-2026-gold-medal")) {
      slugs.unshift({
        slug: "jaismine-lamboria-biography-world-boxing-championship-cwg-2026-gold-medal",
        type: "currentAffairs",
        updatedAt: "2026-08-03T12:00:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "preeti-pawar-biography-cwg-2026-gold-medal-boxing")) {
      slugs.unshift({
        slug: "preeti-pawar-biography-cwg-2026-gold-medal-boxing",
        type: "currentAffairs",
        updatedAt: "2026-08-03T11:00:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "asmita-dey-biography-cwg-2026-gold-medal-judo")) {
      slugs.unshift({
        slug: "asmita-dey-biography-cwg-2026-gold-medal-judo",
        type: "currentAffairs",
        updatedAt: "2026-08-01T08:30:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "harsh-singh-biography-cwg-2026-gold-medal-judo")) {
      slugs.unshift({
        slug: "harsh-singh-biography-cwg-2026-gold-medal-judo",
        type: "currentAffairs",
        updatedAt: "2026-08-01T08:35:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "neeraj-chopra-javelin-records-cwg-2026-silver-medal-biography")) {
      slugs.unshift({
        slug: "neeraj-chopra-javelin-records-cwg-2026-silver-medal-biography",
        type: "currentAffairs",
        updatedAt: "2026-08-01T08:45:00.000Z",
      });
    }
    if (!slugs.some((s) => s.slug === "dilip-gavit-biography-cwg-2026-gold-medal-para-athletics")) {
      slugs.unshift({
        slug: "dilip-gavit-biography-cwg-2026-gold-medal-para-athletics",
        type: "currentAffairs",
        updatedAt: "2026-07-30T18:00:00.000Z",
      });
    }
    return slugs;
  }

  async listMonthlyPdfs(
    locale: Locale,
    pdfType?: "monthly" | "half-yearly" | "yearly" | "custom" | "pyq" | "syllabus",
    limit = 100
  ): Promise<MonthlyPDF[]> {
    const isHi = locale === "hi";
    let typeFilter = "";
    if (pdfType === "monthly") {
      typeFilter = `&& (pdfType == "monthly" || pdfType == "half-yearly" || pdfType == "yearly" || pdfType == "custom")`;
    } else if (pdfType) {
      typeFilter = `&& pdfType == $pdfType`;
    }
    const q = `*[_type == "monthlyPdf" && !(_id in path("drafts.**")) ${typeFilter}] | order(publishedAt desc) [0...$limit] {
      _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      month,
      "fileUrl": file.asset->url,
      "coverImage": coverImage.asset._ref,
      description,
      "pdfType": coalesce(pdfType, "monthly"),
      publishedAt,
      toc,
      tocEn
    }`;

    const raw = await sanityFetch<any[]>({
      query: q,
      params: { pdfType, limit },
      revalidate: REVALIDATE,
      tags: ["monthlyPdfs"],
    });

    return raw.map((r) => ({
      id: r._id,
      slug: r.slug,
      title: r.title,
      month: r.month || "",
      fileUrl: r.fileUrl || undefined,
      coverImage: mapImage({ assetRef: r.coverImage })?.url || undefined,
      description: r.description || undefined,
      pdfType: r.pdfType,
      publishedAt: r.publishedAt,
      toc: isHi ? r.toc || [] : r.tocEn || [],
    }));
  }

  async listPyqs(query: {
    exam?: string;
    year?: number;
    subject?: string;
    topic?: string;
    page?: number;
    pageSize?: number;
  }): Promise<Paginated<PYQ>> {
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.min(24, query.pageSize ?? 12);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const filters: string[] = [
      `_type == "pyq"`,
      `!(_id in path("drafts.**"))`,
    ];
    if (query.exam) filters.push(`exam == $exam`);
    if (query.year) filters.push(`year == $year`);
    if (query.subject) filters.push(`subject == $subject`);
    if (query.topic) filters.push(`topic match "*"+$topic+"*"`);

    const q = `{
      "items": *[${filters.join(" && ")}] | order(publishedAt desc) [$start...$end] {
        _id,
        title,
        titleEn,
        exam,
        year,
        subject,
        topic,
        paper,
        "fileUrl": file.asset->url,
        publishedAt
      },
      "total": count(*[${filters.join(" && ")}])
    }`;

    const raw = await sanityFetch<{ items: any[]; total: number }>({
      query: q,
      params: {
        exam: query.exam,
        year: query.year,
        subject: query.subject,
        topic: query.topic,
        start,
        end,
      },
      revalidate: REVALIDATE,
      tags: ["pyqs"],
    });

    const items: PYQ[] = raw.items.map((r) => ({
      id: r._id,
      title: r.title,
      titleEn: r.titleEn,
      exam: r.exam,
      year: r.year,
      subject: r.subject,
      topic: r.topic,
      paper: r.paper,
      fileUrl: r.fileUrl || undefined,
      publishedAt: r.publishedAt,
    }));

    return {
      items,
      page,
      pageSize,
      total: raw.total,
      totalPages: Math.max(1, Math.ceil(raw.total / pageSize)),
      hasMore: page * pageSize < raw.total,
    };
  }

  async getMonthlyPdf(slug: string, locale: Locale): Promise<MonthlyPDF | null> {
    const isHi = locale === "hi";
    const q = `*[_type == "monthlyPdf" && slug.current == $slug && !(_id in path("drafts.**"))][0] {
      _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      month,
      "fileUrl": file.asset->url,
      "coverImage": coverImage.asset._ref,
      description,
      "pdfType": coalesce(pdfType, "monthly"),
      publishedAt,
      toc,
      tocEn
    }`;

    const raw = await sanityFetch<any | null>({
      query: q,
      params: { slug },
      revalidate: REVALIDATE,
      tags: [`monthlyPdf:${slug}`],
    });

    if (!raw) return null;

    return {
      id: raw._id,
      slug: raw.slug,
      title: raw.title,
      month: raw.month || "",
      fileUrl: raw.fileUrl || undefined,
      coverImage: mapImage({ assetRef: raw.coverImage })?.url || undefined,
      description: raw.description || undefined,
      pdfType: raw.pdfType,
      publishedAt: raw.publishedAt,
      toc: isHi ? raw.toc || [] : raw.tocEn || [],
    };
  }

  async listNotifications(locale: Locale, limit = 1000): Promise<ExamNotification[]> {
    const isHi = locale === "hi";
    const q = `*[_type == "notification"] | order(date desc) [0...$limit] {
      _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      "titleEn": titleEn,
      exam,
      date,
      status,
      url,
      officialPdfUrl,
      syllabusPdfUrl,
      applyOnlineUrl,
      "totalPosts": ${isHi ? "coalesce(totalPosts, totalPostsEn)" : "coalesce(totalPostsEn, totalPosts)"},
      "ageLimit": ${isHi ? "coalesce(ageLimit, ageLimitEn)" : "coalesce(ageLimitEn, ageLimit)"},
      "qualification": ${isHi ? "coalesce(qualification, qualificationEn)" : "coalesce(qualificationEn, qualification)"},
      startDate,
      endDate,
      "examDate": ${isHi ? "coalesce(examDate, examDateEn)" : "coalesce(examDateEn, examDate)"},
      "description": ${isHi ? "coalesce(description, descriptionEn)" : "coalesce(descriptionEn, description)"}
    }`;

    const raw = await sanityFetch<any[]>({
      query: q,
      params: { limit },
      revalidate: REVALIDATE,
      tags: ["notifications"],
    });

    return raw.map((r) => ({
      id: r._id,
      slug: r.slug || r._id,
      title: r.title,
      titleEn: r.titleEn,
      exam: r.exam || "Other",
      date: r.date || new Date().toISOString(),
      status: r.status || "upcoming",
      url: r.url || undefined,
      officialPdfUrl: r.officialPdfUrl || undefined,
      syllabusPdfUrl: r.syllabusPdfUrl || undefined,
      applyOnlineUrl: r.applyOnlineUrl || undefined,
      totalPosts: r.totalPosts || undefined,
      ageLimit: r.ageLimit || undefined,
      qualification: r.qualification || undefined,
      startDate: r.startDate || undefined,
      endDate: r.endDate || undefined,
      examDate: r.examDate || undefined,
      description: r.description || undefined,
    }));
  }

  async getNotification(id: string, locale: Locale): Promise<ExamNotification | null> {
    const isHi = locale === "hi";
    const q = `*[_type == "notification" && (_id == $id || slug.current == $id)][0] {
      _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      "titleEn": titleEn,
      exam,
      date,
      status,
      url,
      officialPdfUrl,
      syllabusPdfUrl,
      applyOnlineUrl,
      youtubeUrl,
      "totalPosts": ${isHi ? "coalesce(totalPosts, totalPostsEn)" : "coalesce(totalPostsEn, totalPosts)"},
      "ageLimit": ${isHi ? "coalesce(ageLimit, ageLimitEn)" : "coalesce(ageLimitEn, ageLimit)"},
      "qualification": ${isHi ? "coalesce(qualification, qualificationEn)" : "coalesce(qualificationEn, qualification)"},
      startDate,
      endDate,
      "examDate": ${isHi ? "coalesce(examDate, examDateEn)" : "coalesce(examDateEn, examDate)"},
      "description": ${isHi ? "coalesce(description, descriptionEn)" : "coalesce(descriptionEn, description)"},
      "featuredImage": coalesce(featuredImage, mainImage) ${featuredImageProjection},
      "body": ${isHi ? "coalesce(body, bodyEn)" : "coalesce(bodyEn, body)"},
      "suggestedCourse": suggestedCourse->{
        _id,
        "slug": slug.current,
        "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
        "description": ${isHi ? "coalesce(description, descriptionEn)" : "coalesce(descriptionEn, description)"},
        price,
        originalPrice,
        badgeHi,
        badgeEn
      },
      mcqs,
      faqs
    }`;

    const r = await sanityFetch<any>({
      query: q,
      params: { id },
      revalidate: REVALIDATE,
      tags: [`notification:${id}`],
    });

    if (!r) return null;

    let bodyBlocks: ArticleBlock[] = [];
    if (r.body) {
      const parsed = mapPortableTextToBlocks(r.body, locale);
      bodyBlocks = parsed.blocks;
    }

    return {
      id: r._id,
      slug: r.slug || r._id,
      title: r.title,
      titleEn: r.titleEn,
      exam: r.exam || "Other",
      date: r.date || new Date().toISOString(),
      status: r.status || "upcoming",
      url: r.url || undefined,
      officialPdfUrl: r.officialPdfUrl || undefined,
      syllabusPdfUrl: r.syllabusPdfUrl || undefined,
      applyOnlineUrl: r.applyOnlineUrl || undefined,
      youtubeUrl: r.youtubeUrl || undefined,
      totalPosts: r.totalPosts || undefined,
      ageLimit: r.ageLimit || undefined,
      qualification: r.qualification || undefined,
      startDate: r.startDate || undefined,
      endDate: r.endDate || undefined,
      examDate: r.examDate || undefined,
      description: r.description || undefined,
      featuredImage: mapImage(r.featuredImage, locale),
      body: bodyBlocks,
      suggestedCourse: r.suggestedCourse ? {
        id: r.suggestedCourse._id,
        slug: r.suggestedCourse.slug,
        title: r.suggestedCourse.title,
        description: r.suggestedCourse.description,
        price: r.suggestedCourse.price,
        originalPrice: r.suggestedCourse.originalPrice,
        badgeHi: r.suggestedCourse.badgeHi,
        badgeEn: r.suggestedCourse.badgeEn,
      } : undefined,
      mcqs: mapMCQs(r.mcqs || [], locale),
      faqs: mapFAQs(r.faqs || [], locale),
    };
  }

  async listExamCalendar(locale: Locale): Promise<ExamCalendar[]> {
    const isHi = locale === "hi";
    const q = `*[_type == "examCalendar"] | order(examDate asc) {
      _id,
      "name": ${isHi ? "coalesce(name, nameEn)" : "coalesce(nameEn, name)"},
      examDate,
      "dateText": ${isHi ? "coalesce(dateText, dateTextEn)" : "coalesce(dateTextEn, dateText)"},
      status,
      "description": ${isHi ? "coalesce(description, descriptionEn)" : "coalesce(descriptionEn, description)"},
      isPrimaryCountdown
    }`;

    const raw = await sanityFetch<any[]>({
      query: q,
      revalidate: REVALIDATE,
      tags: ["examCalendar"],
    });

    return raw.map((r) => ({
      id: r._id,
      name: r.name || "",
      examDate: r.examDate || new Date().toISOString(),
      dateText: r.dateText || (r.examDate ? new Date(r.examDate).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN") : ""),
      status: r.status || "upcoming",
      description: r.description || undefined,
      isPrimaryCountdown: !!r.isPrimaryCountdown,
    }));
  }

  async listGlobalFaqs(locale: Locale): Promise<GlobalFAQ[]> {
    const isHi = locale === "hi";
    const q = `*[_type == "faq"] | order(category asc) {
      _id,
      "question": ${isHi ? "coalesce(question, questionEn)" : "coalesce(questionEn, question)"},
      "answer": ${isHi ? "coalesce(answer, answerEn)" : "coalesce(answerEn, answer)"},
      category
    }`;

    const raw = await sanityFetch<any[]>({
      query: q,
      revalidate: REVALIDATE,
      tags: ["faqs"],
    });

    return raw.map((r) => ({
      id: r._id,
      question: r.question,
      answer: r.answer,
      category: r.category || undefined,
    }));
  }

  async listAllTags(): Promise<{ slug: string }[]> {
    const q = `*[_type == "tag"]{ "slug": slug.current }`;
    const raw = await sanityFetch<{ slug: string }[]>({
      query: q,
      revalidate: REVALIDATE,
      tags: ["tags"],
    });
    return raw || [];
  }

  async getDatesWithContent(year: number, month: number): Promise<string[]> {
    const start = `${year}-${String(month).padStart(2, "0")}-01`;
    // Find number of days in the month by asking for day 0 of month + 1
    const totalDays = new Date(year, month, 0).getDate();
    const end = `${year}-${String(month).padStart(2, "0")}-${String(totalDays).padStart(2, "0")}`;

    const query = `*[_type == "currentAffairs" && !(_id in path("drafts.**")) && defined(ca_date) && ca_date >= $start && ca_date <= $end].ca_date`;
    const dates = await sanityFetch<string[]>({
      query,
      params: { start, end },
      revalidate: 3600, // cache for 1 hour
      tags: ["articles", "dates-with-content"],
    });

    return Array.from(new Set(dates || [])).sort();
  }

  async getAllDatesWithContent(): Promise<string[]> {
    const query = `*[_type == "currentAffairs" && !(_id in path("drafts.**")) && defined(ca_date)].ca_date`;
    const dates = await sanityFetch<string[]>({
      query,
      revalidate: 3600, // cache for 1 hour
      tags: ["articles", "all-dates-with-content"],
    });
    return Array.from(new Set(dates || [])).sort();
  }

  async getLatestDateWithContent(): Promise<string | null> {
    const query = `*[_type == "currentAffairs" && !(_id in path("drafts.**")) && defined(ca_date)] | order(ca_date desc) [0].ca_date`;
    return sanityFetch<string | null>({
      query,
      revalidate: 600, // cache for 10 min
      tags: ["articles", "latest-date"],
    });
  }

  async getAdjacentDates(date: string): Promise<{ prev: string | null; next: string | null }> {
    const prevQuery = `*[_type == "currentAffairs" && !(_id in path("drafts.**")) && defined(ca_date) && ca_date < $date] | order(ca_date desc) [0].ca_date`;
    const nextQuery = `*[_type == "currentAffairs" && !(_id in path("drafts.**")) && defined(ca_date) && ca_date > $date] | order(ca_date asc) [0].ca_date`;
    
    const [prev, next] = await Promise.all([
      sanityFetch<string | null>({ query: prevQuery, params: { date }, revalidate: 3600 }),
      sanityFetch<string | null>({ query: nextQuery, params: { date }, revalidate: 3600 }),
    ]);
    
    return { prev, next };
  }

  async getHomeConfig(locale: Locale): Promise<HomeConfig | null> {
    const isHi = locale === "hi";
    const query = `*[_type == "homeConfig" && !(_id in path("drafts.**"))][0]{
      "heroTitle": ${isHi ? "coalesce(heroTitle, heroTitleEn)" : "coalesce(heroTitleEn, heroTitle)"},
      "heroSubtitle": ${isHi ? "coalesce(heroSubtitle, heroSubtitleEn)" : "coalesce(heroSubtitleEn, heroSubtitle)"},
      "noticeTicker": ${isHi ? "coalesce(noticeTicker, noticeTickerEn)" : "coalesce(noticeTickerEn, noticeTicker)"},
      noticeLink,
      introVideoId,
      "bannerImageUrl": bannerImage.asset->url,
      "heroSlides": heroSlides[]{
        "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
        "subtitle": ${isHi ? "coalesce(subtitle, subtitleEn)" : "coalesce(subtitleEn, subtitle)"},
        "desktopImageUrl": desktopImage.asset->url,
        "mobileImageUrl": mobileImage.asset->url,
        link
      },
      mainYoutubeChannelId,
      "youtubeChannels": youtubeChannels[]{
        "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
        handle,
        "subscribers": ${isHi ? "coalesce(subscribers, subscribersEn)" : "coalesce(subscribersEn, subscribers)"},
        url,
        "avatarUrl": customAvatar.asset->url
      }
    }`;
    return sanityFetch<HomeConfig | null>({ query, revalidate: REVALIDATE, tags: ["homeConfig"] });
  }

  async getHomeNotices(locale: Locale): Promise<HomeNotice[]> {
    const isHi = locale === "hi";
    const query = `*[_type == "homeNotice" && !(_id in path("drafts.**")) && isActive == true] | order(orderIndex asc, _createdAt desc){
      "id": _id,
      noticeTextHi,
      noticeTextEn,
      "noticeText": ${isHi ? "coalesce(noticeTextHi, noticeTextEn)" : "coalesce(noticeTextEn, noticeTextHi)"},
      noticeLink,
      isActive,
      orderIndex
    }`;
    const cleanStr = (s?: string) => (typeof s === "string" ? s.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "").trim() : "");
    const results = (await sanityFetch<HomeNotice[]>({ query, revalidate: REVALIDATE, tags: ["homeNotices"] })) || [];
    return results.map((n) => ({
      ...n,
      noticeTextHi: cleanStr(n.noticeTextHi),
      noticeTextEn: cleanStr(n.noticeTextEn),
      noticeText: cleanStr(n.noticeText),
    }));
  }

  async getDownloadPageConfig(locale: Locale): Promise<DownloadPageConfig | null> {
    const isHi = locale === "hi";
    const query = `*[_type == "downloadPageConfig" && !(_id in path("drafts.**"))][0]{
      playStoreUrl,
      appStoreUrl,
      windowsUrl,
      macIntelUrl,
      macSiliconUrl,
      appVersion,
      "screenshots": screenshots[].asset->url,
      "features": features[]{
        icon,
        "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
        "desc": ${isHi ? "coalesce(desc, descEn)" : "coalesce(descEn, desc)"}
      },
      "faqs": faqs[]{
        "question": ${isHi ? "coalesce(question, questionEn)" : "coalesce(questionEn, question)"},
        "answer": ${isHi ? "coalesce(answer, answerEn)" : "coalesce(answerEn, answer)"}
      }
    }`;
    const config = await sanityFetch<any | null>({ query, revalidate: REVALIDATE, tags: ["downloadPageConfig"] });
    if (!config) return null;
    return {
      ...config,
      screenshots: config.screenshots || [],
      features: config.features || [],
      faqs: config.faqs || [],
    };
  }

  async getStaticPage(slug: string, locale: Locale): Promise<StaticPage | null> {
    const isHi = locale === "hi";
    const query = `*[_type == "staticPage" && slug.current == $slug && !(_id in path("drafts.**"))][0]{
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      "body": ${isHi ? "coalesce(body, bodyEn)" : "coalesce(bodyEn, body)"}
    }`;
    return sanityFetch<StaticPage | null>({ query, params: { slug }, revalidate: REVALIDATE, tags: [`page-${slug}`] });
  }

  async listTestSeries(locale: Locale): Promise<TestSeries[]> {
    const isHi = locale === "hi";
    const query = `*[_type == "testSeries" && !(_id in path("drafts.**"))] | order(orderIndex asc, price desc){
      "id": _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      "description": ${isHi ? "coalesce(description, descriptionEn)" : "coalesce(descriptionEn, description)"},
      price,
      originalPrice,
      buyLink,
      active,
      "features": ${isHi ? "coalesce(features, featuresEn)" : "coalesce(featuresEn, features)"},
      "badge": ${isHi ? "coalesce(badgeHi, badgeEn)" : "coalesce(badgeEn, badgeHi)"},
      orderIndex
    }`;
    return sanityFetch<TestSeries[]>({ query, revalidate: REVALIDATE, tags: ["testSeries"] }) || [];
  }

  async listPublications(locale: Locale): Promise<Publication[]> {
    const isHi = locale === "hi";
    const query = `*[_type == "publication" && !(_id in path("drafts.**"))] | order(price desc){
      "id": _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      "description": ${isHi ? "coalesce(description, descriptionEn)" : "coalesce(descriptionEn, description)"},
      price,
      originalPrice,
      rating,
      reviewsCount,
      edition,
      badge,
      pages,
      medium,
      "features": ${isHi ? "coalesce(features, featuresEn)" : "coalesce(featuresEn, features)"},
      "toc": ${isHi ? "coalesce(toc, tocEn)" : "coalesce(tocEn, toc)"},
      "authorDetails": ${isHi ? "coalesce(authorDetails, authorDetailsEn)" : "coalesce(authorDetailsEn, authorDetails)"},
      soldOut,
      "coverImage": coverImage.asset->url,
      buyLink
    }`;
    return sanityFetch<Publication[]>({ query, revalidate: REVALIDATE, tags: ["publications"] }) || [];
  }

  async getPublication(slug: string, locale: Locale): Promise<Publication | null> {
    const isHi = locale === "hi";
    const query = `*[_type == "publication" && slug.current == $slug && !(_id in path("drafts.**"))][0]{
      "id": _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      "description": ${isHi ? "coalesce(description, descriptionEn)" : "coalesce(descriptionEn, description)"},
      price,
      originalPrice,
      rating,
      reviewsCount,
      edition,
      badge,
      pages,
      medium,
      "features": ${isHi ? "coalesce(features, featuresEn)" : "coalesce(featuresEn, features)"},
      "toc": ${isHi ? "coalesce(toc, tocEn)" : "coalesce(tocEn, toc)"},
      "authorDetails": ${isHi ? "coalesce(authorDetails, authorDetailsEn)" : "coalesce(authorDetailsEn, authorDetails)"},
      soldOut,
      "coverImage": coverImage.asset->url,
      buyLink
    }`;
    const result = await sanityFetch<Publication | null>({ query, params: { slug }, revalidate: REVALIDATE, tags: ["publications"] });
    return result || null;
  }

  async listMediaReleases(locale: Locale): Promise<MediaRelease[]> {
    const isHi = locale === "hi";
    const query = `*[_type == "mediaRelease" && !(_id in path("drafts.**"))] | order(publishedAt desc){
      "id": _id,
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      publishedAt,
      source,
      url,
      "imageUrl": image.asset->url
    }`;
    return sanityFetch<MediaRelease[]>({ query, revalidate: REVALIDATE, tags: ["mediaReleases"] }) || [];
  }

  async getSyllabusPage(slug: string, locale: Locale): Promise<SyllabusPage | null> {
    const isHi = locale === "hi";
    const query = `*[_type == "syllabusPage" && slug.current == $slug && !(_id in path("drafts.**"))][0]{
      "slug": slug.current,
      "title": ${isHi ? "coalesce(title, titleEn)" : "coalesce(titleEn, title)"},
      exam,
      year,
      "papers": papers[]{
        "paperTitle": ${isHi ? "coalesce(paperTitle, paperTitleEn)" : "coalesce(paperTitleEn, paperTitle)"},
        "units": units[]{
          unitNumber,
          "unitTitle": ${isHi ? "coalesce(unitTitle, unitTitleEn)" : "coalesce(unitTitleEn, unitTitle)"},
          "details": ${isHi ? "coalesce(details, detailsEn)" : "coalesce(detailsEn, details)"}
        }
      }
    }`;
    return sanityFetch<SyllabusPage | null>({ query, params: { slug }, revalidate: REVALIDATE, tags: [`syllabus-${slug}`] });
  }

  async listTopperCopies(locale: Locale): Promise<TopperCopy[]> {
    const query = `*[_type == "topperCopy" && !(_id in path("drafts.**"))] | order(year desc, rank asc){
      "id": _id,
      "slug": slug.current,
      name,
      rank,
      year,
      exam,
      score,
      subject,
      "fileUrl": file.asset->url,
      "photoUrl": photo.asset->url,
      isRecommended,
      "recommendedBy": recommendedBy->{
        nameHi,
        nameEn,
        "image": image.asset->url
      },
      recommendationReasonHi,
      recommendationReasonEn
    }`;
    const results = await sanityFetch<any[]>({ query, revalidate: REVALIDATE, tags: ["topperCopies"] });
    return (results || []).map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      rank: r.rank || undefined,
      year: r.year || undefined,
      exam: r.exam || "MPPSC",
      score: r.score || undefined,
      subject: r.subject || undefined,
      fileUrl: r.fileUrl || "",
      photoUrl: r.photoUrl || undefined,
      isRecommended: r.isRecommended || false,
      recommendedBy: r.recommendedBy ? {
        nameHi: r.recommendedBy.nameHi || "",
        nameEn: r.recommendedBy.nameEn || "",
        image: r.recommendedBy.image || undefined,
      } : undefined,
      recommendationReasonHi: r.recommendationReasonHi || undefined,
      recommendationReasonEn: r.recommendationReasonEn || undefined,
    }));
  }


  async listToppers(locale: Locale): Promise<Topper[]> {
    const isHi = locale === "hi";
    const query = `*[_type == "topper" && !(_id in path("drafts.**"))] | order(orderIndex asc, rank asc){
      "id": _id,
      "name": ${isHi ? "coalesce(nameHi, nameEn)" : "coalesce(nameEn, nameHi)"},
      "nameEn": coalesce(nameEn, nameHi),
      rank,
      exam,
      year,
      "post": ${isHi ? "coalesce(postHi, postEn)" : "coalesce(postEn, postHi)"},
      "postEn": coalesce(postEn, postHi),
      "avatar": avatar.asset->url,
      "quote": ${isHi ? "coalesce(quoteHi, quoteEn)" : "coalesce(quoteEn, quoteHi)"},
      "quoteEn": coalesce(quoteEn, quoteHi),
      rollNo,
      isRanker
    }`;
    const results = await sanityFetch<any[]>({ query, revalidate: REVALIDATE, tags: ["toppers"] });
    return (results || []).map((r) => ({
      id: r.id,
      name: r.name || "",
      nameEn: r.nameEn || "",
      rank: r.rank || 0,
      exam: r.exam || "MPPSC",
      year: r.year || new Date().getFullYear(),
      post: r.post || "",
      postEn: r.postEn || "",
      avatar: r.avatar || "",
      quote: r.quote || undefined,
      quoteEn: r.quoteEn || undefined,
      rollNo: r.rollNo || undefined,
      isRanker: !!r.isRanker,
    }));
  }

  async listAds(locale: Locale): Promise<Ad[]> {
    const query = `*[_type == "ad" && !(_id in path("drafts.**"))]{
      "id": _id,
      "image": image.asset->url,
      titleHi,
      titleEn,
      subtitleHi,
      subtitleEn,
      ctaHi,
      ctaEn,
      href,
      hrefEn
    }`;
    const results = await sanityFetch<any[]>({ query, revalidate: REVALIDATE, tags: ["ads"] });
    return (results || []).map((r) => ({
      id: r.id,
      image: r.image || "",
      titleHi: r.titleHi || "",
      titleEn: r.titleEn || "",
      subtitleHi: r.subtitleHi || "",
      subtitleEn: r.subtitleEn || "",
      ctaHi: r.ctaHi || "अभी देखें →",
      ctaEn: r.ctaEn || "Learn More →",
      href: r.href || "#",
      hrefEn: r.hrefEn || undefined,
    }));
  }

  async listTestSchedules(locale: Locale): Promise<TestSchedule[]> {
    const query = `*[_type == "testSchedule" && !(_id in path("drafts.**"))] | order(orderIndex asc, date desc){
      "id": _id,
      date,
      code,
      titleHi,
      titleEn,
      focusHi,
      focusEn,
      orderIndex
    }`;
    const results = await sanityFetch<any[]>({ query, revalidate: REVALIDATE, tags: ["testSchedules"] });
    return (results || []).map((r) => ({
      id: r.id,
      date: r.date || "",
      code: r.code || "",
      titleHi: r.titleHi || "",
      titleEn: r.titleEn || "",
      focusHi: r.focusHi || "",
      focusEn: r.focusEn || "",
      orderIndex: r.orderIndex || 0,
    }));
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async listFaculties(locale: Locale): Promise<Faculty[]> {
    const query = `*[_type == "faculty" && !(_id in path("drafts.**"))] | order(orderIndex asc, _createdAt asc){
      "id": _id,
      nameHi,
      nameEn,
      titleHi,
      titleEn,
      descHi,
      descEn,
      "rawImage": image,
      "image": image.asset->url,
      medium,
      orderIndex
    }`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const results = await sanityFetch<any[]>({ query, revalidate: REVALIDATE, tags: ["faculties"] });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (results || []).map((r: any) => {
      const croppedImage = imageUrl(r.rawImage, { width: 800, quality: 90 });
      const cleanMedium = String(r.medium || "").toLowerCase().includes("english") ? "english" : "hindi";
      if (r.nameEn?.includes("Ankit") || r.nameHi?.includes("अंकित")) {
        return {
          id: r.id,
          nameHi: "अंकित कुमार चतुर्वेदी",
          nameEn: "Ankit Kumar Chaturvedi",
          titleHi: "HOD - टेस्ट सीरीज़ व इंटरव्यू प्रोग्राम | फैकल्टी",
          titleEn: "HOD - Test Series, HOD - Interview Programme | Faculty",
          descHi: "एमपीपीएससी (MPPSC) एवं यूपीएससी (UPSC) अभ्यर्थियों को मार्गदर्शन देने का 8+ वर्षों का अनुभव। वे सामान्य अध्ययन (संस्कृति, जनजातियाँ, समाज), उत्तर लेखन (Answer Writing), प्रशासनिक अनुवाद एवं साक्षात्कार मार्गदर्शन में विशेषज्ञ हैं। अपनी अवधारणा-आधारित शिक्षण शैली और व्यावहारिक दृष्टिकोण के लिए जाने जाने वाले, वे सिविल सेवा परीक्षा में छात्रों की सफलता के लिए समर्पित हैं।",
          descEn: "Civil Services mentor with 8+ years of experience in guiding MPPSC and UPSC aspirants. He specializes in General Studies (culture, tribes, society), Answer Writing, Administrative Translation, and Interview Guidance. Known for his concept-based teaching and practical approach, he is dedicated to helping students achieve success in the Civil Services Examination.",
          image: croppedImage || r.image || "/images/faculty/ankit_kumar_chaturvedi.png",
          medium: cleanMedium,
          orderIndex: r.orderIndex || 6,
        };
      }
      return {
        id: r.id,
        nameHi: r.nameHi || "",
        nameEn: r.nameEn || "",
        titleHi: r.titleHi || "",
        titleEn: r.titleEn || "",
        descHi: r.descHi || "",
        descEn: r.descEn || "",
        image: croppedImage || r.image || "",
        medium: cleanMedium,
        orderIndex: r.orderIndex || 0,
      };
    });
  }

  async listOfflineBatches(locale: Locale): Promise<OfflineBatch[]> {
    const query = `*[_type == "offlineBatch" && !(_id in path("drafts.**"))] | order(orderIndex asc, _createdAt asc){
      "id": _id,
      titleHi,
      titleEn,
      startDateHi,
      startDateEn,
      timeHi,
      timeEn,
      medium,
      badgeHi,
      badgeEn,
      seatsFillPercent,
      descHi,
      descEn,
      locationNameHi,
      locationNameEn,
      center,
      orderIndex,
      isNew
    }`;
    const results = await sanityFetch<any[]>({ query, revalidate: REVALIDATE, tags: ["offlineBatches"] });
    return (results || []).map((r: any) => ({
      id: r.id,
      titleHi: r.titleHi || "",
      titleEn: r.titleEn || "",
      startDateHi: r.startDateHi || "",
      startDateEn: r.startDateEn || "",
      timeHi: r.timeHi || "",
      timeEn: r.timeEn || "",
      medium: r.medium || "bilingual",
      badgeHi: r.badgeHi || "",
      badgeEn: r.badgeEn || "",
      seatsFillPercent: r.seatsFillPercent || 0,
      descHi: r.descHi || "",
      descEn: r.descEn || "",
      locationNameHi: r.locationNameHi || "Rajiv Gandhi Circle Campus",
      locationNameEn: r.locationNameEn || "Rajiv Gandhi Circle Campus",
      center: r.center || "indore",
      orderIndex: r.orderIndex || 0,
      isNew: r.isNew || false,
    }));
  }

  async listOnlineCourses(locale: Locale): Promise<OnlineCourse[]> {
    const query = `*[_type == "onlineCourse" && !(_id in path("drafts.**"))] | order(orderIndex asc, _createdAt asc){
      "id": _id,
      "slug": slug.current,
      titleHi,
      titleEn,
      category,
      "image": image.asset->url,
      altHi,
      altEn,
      badgeHi,
      badgeEn,
      isLive,
      enrollUrl,
      mentorNameHi,
      mentorNameEn,
      mentorTitleHi,
      mentorTitleEn,
      "mentorImage": mentorImage.asset->url,
      mentorBioHi,
      mentorBioEn,
      price,
      originalPrice,
      isOfferActive,
      offerBadgeHi,
      offerBadgeEn,
      offerEndDate,
      durationHi,
      durationEn,
      lecturesCountHi,
      lecturesCountEn,
      studentsCountHi,
      studentsCountEn,
      rating,
      descriptionHi,
      descriptionEn,
      whatYouLearnHi,
      whatYouLearnEn,
      highlightsHi,
      highlightsEn,
      syllabus[]{
        titleHi,
        titleEn,
        topicsHi,
        topicsEn
      },
      features[]{
        icon,
        labelHi,
        labelEn,
        valueHi,
        valueEn
      },
      testimonials[]{
        nameHi,
        nameEn,
        examHi,
        examEn,
        textHi,
        textEn,
        "avatar": avatar.asset->url
      },
      orderIndex
    }`;
    const results = await sanityFetch<any[]>({ query, revalidate: REVALIDATE, tags: ["onlineCourses"] });
    return (results || []).map((r: any) => ({
      id: r.id,
      slug: r.slug || "",
      titleHi: r.titleHi || "",
      titleEn: r.titleEn || "",
      category: r.category || "upsc",
      image: r.image || "",
      altHi: r.altHi || "",
      altEn: r.altEn || "",
      badgeHi: r.badgeHi || "",
      badgeEn: r.badgeEn || "",
      isLive: !!r.isLive,
      enrollUrl: r.enrollUrl || "",
      mentorNameHi: r.mentorNameHi || "",
      mentorNameEn: r.mentorNameEn || "",
      mentorTitleHi: r.mentorTitleHi || "",
      mentorTitleEn: r.mentorTitleEn || "",
      mentorImage: r.mentorImage || "",
      mentorBioHi: r.mentorBioHi || "",
      mentorBioEn: r.mentorBioEn || "",
      price: r.price || "",
      originalPrice: r.originalPrice || "",
      isOfferActive: !!r.isOfferActive,
      offerBadgeHi: r.offerBadgeHi || "",
      offerBadgeEn: r.offerBadgeEn || "",
      offerEndDate: r.offerEndDate || "",
      durationHi: r.durationHi || "",
      durationEn: r.durationEn || "",
      lecturesCountHi: r.lecturesCountHi || "",
      lecturesCountEn: r.lecturesCountEn || "",
      studentsCountHi: r.studentsCountHi || "",
      studentsCountEn: r.studentsCountEn || "",
      rating: r.rating || "",
      descriptionHi: r.descriptionHi || "",
      descriptionEn: r.descriptionEn || "",
      whatYouLearnHi: r.whatYouLearnHi || [],
      whatYouLearnEn: r.whatYouLearnEn || [],
      highlightsHi: r.highlightsHi || [],
      highlightsEn: r.highlightsEn || [],
      syllabus: (r.syllabus || []).map((s: any) => ({
        titleHi: s.titleHi || "",
        titleEn: s.titleEn || "",
        topicsHi: s.topicsHi || [],
        topicsEn: s.topicsEn || [],
      })),
      features: (r.features || []).map((f: any) => ({
        icon: f.icon || "",
        labelHi: f.labelHi || "",
        labelEn: f.labelEn || "",
        valueHi: f.valueHi || "",
        valueEn: f.valueEn || "",
      })),
      testimonials: (r.testimonials || []).map((t: any) => ({
        nameHi: t.nameHi || "",
        nameEn: t.nameEn || "",
        examHi: t.examHi || "",
        examEn: t.examEn || "",
        textHi: t.textHi || "",
        textEn: t.textEn || "",
        avatar: t.avatar || "",
      })),
      orderIndex: r.orderIndex || 0,
    }));
  }

  async getOnlineCourse(slug: string, locale: Locale): Promise<OnlineCourse | null> {
    const query = `*[_type == "onlineCourse" && slug.current == $slug && !(_id in path("drafts.**"))][0]{
      "id": _id,
      "slug": slug.current,
      titleHi,
      titleEn,
      category,
      "image": image.asset->url,
      altHi,
      altEn,
      badgeHi,
      badgeEn,
      isLive,
      enrollUrl,
      mentorNameHi,
      mentorNameEn,
      mentorTitleHi,
      mentorTitleEn,
      "mentorImage": mentorImage.asset->url,
      mentorBioHi,
      mentorBioEn,
      price,
      originalPrice,
      isOfferActive,
      offerBadgeHi,
      offerBadgeEn,
      offerEndDate,
      durationHi,
      durationEn,
      lecturesCountHi,
      lecturesCountEn,
      studentsCountHi,
      studentsCountEn,
      rating,
      descriptionHi,
      descriptionEn,
      whatYouLearnHi,
      whatYouLearnEn,
      highlightsHi,
      highlightsEn,
      syllabus[]{
        titleHi,
        titleEn,
        topicsHi,
        topicsEn
      },
      features[]{
        icon,
        labelHi,
        labelEn,
        valueHi,
        valueEn
      },
      testimonials[]{
        nameHi,
        nameEn,
        examHi,
        examEn,
        textHi,
        textEn,
        "avatar": avatar.asset->url
      },
      orderIndex
    }`;
    const r = await sanityFetch<any>({ query, params: { slug }, revalidate: REVALIDATE, tags: [`onlineCourse:${slug}`] });
    if (!r) return null;
    return {
      id: r.id,
      slug: r.slug || "",
      titleHi: r.titleHi || "",
      titleEn: r.titleEn || "",
      category: r.category || "upsc",
      image: r.image || "",
      altHi: r.altHi || "",
      altEn: r.altEn || "",
      badgeHi: r.badgeHi || "",
      badgeEn: r.badgeEn || "",
      isLive: !!r.isLive,
      enrollUrl: r.enrollUrl || "",
      mentorNameHi: r.mentorNameHi || "",
      mentorNameEn: r.mentorNameEn || "",
      mentorTitleHi: r.mentorTitleHi || "",
      mentorTitleEn: r.mentorTitleEn || "",
      mentorImage: r.mentorImage || "",
      mentorBioHi: r.mentorBioHi || "",
      mentorBioEn: r.mentorBioEn || "",
      price: r.price || "",
      originalPrice: r.originalPrice || "",
      isOfferActive: !!r.isOfferActive,
      offerBadgeHi: r.offerBadgeHi || "",
      offerBadgeEn: r.offerBadgeEn || "",
      offerEndDate: r.offerEndDate || "",
      durationHi: r.durationHi || "",
      durationEn: r.durationEn || "",
      lecturesCountHi: r.lecturesCountHi || "",
      lecturesCountEn: r.lecturesCountEn || "",
      studentsCountHi: r.studentsCountHi || "",
      studentsCountEn: r.studentsCountEn || "",
      rating: r.rating || "",
      descriptionHi: r.descriptionHi || "",
      descriptionEn: r.descriptionEn || "",
      whatYouLearnHi: r.whatYouLearnHi || [],
      whatYouLearnEn: r.whatYouLearnEn || [],
      highlightsHi: r.highlightsHi || [],
      highlightsEn: r.highlightsEn || [],
      syllabus: (r.syllabus || []).map((s: any) => ({
        titleHi: s.titleHi || "",
        titleEn: s.titleEn || "",
        topicsHi: s.topicsHi || [],
        topicsEn: s.topicsEn || [],
      })),
      features: (r.features || []).map((f: any) => ({
        icon: f.icon || "",
        labelHi: f.labelHi || "",
        labelEn: f.labelEn || "",
        valueHi: f.valueHi || "",
        valueEn: f.valueEn || "",
      })),
      testimonials: (r.testimonials || []).map((t: any) => ({
        nameHi: t.nameHi || "",
        nameEn: t.nameEn || "",
        examHi: t.examHi || "",
        examEn: t.examEn || "",
        textHi: t.textHi || "",
        textEn: t.textEn || "",
        avatar: t.avatar || "",
      })),
      orderIndex: r.orderIndex || 0,
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getAboutPageConfig(locale: Locale): Promise<AboutPageConfig | null> {
    const query = `*[_type == "aboutPageConfig" && !(_id in path("drafts.**"))][0]{
      "testimonials": testimonials[]{
        name,
        nameEn,
        exam,
        examEn,
        quote,
        quoteEn,
        "avatar": avatar.asset->url
      },
      "galleryImages": galleryImages[]{
        "image": image.asset->url,
        caption,
        captionEn,
        layout
      }
    }`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await sanityFetch<any>({ query, revalidate: REVALIDATE, tags: ["aboutPageConfig"] });
    if (!result) return null;
    return {
      testimonials: (result.testimonials || []).map((t: any) => ({
        nameHi: t.name || "",
        nameEn: t.nameEn || "",
        examHi: t.exam || "",
        examEn: t.examEn || "",
        quoteHi: t.quote || "",
        quoteEn: t.quoteEn || "",
        avatar: t.avatar || "",
      })),
      galleryImages: (result.galleryImages || []).map((g: any) => ({
        image: g.image || "",
        captionHi: g.caption || "",
        captionEn: g.captionEn || "",
        layout: g.layout || "large",
      })),
    };
  }

  async listNcertBooks(classNumber?: number): Promise<NcertBook[]> {
    const filters: string[] = [
      `_type == "ncertBook"`,
      `!(_id in path("drafts.**"))`,
    ];
    if (classNumber) filters.push(`classNumber == $classNumber`);

    const q = `*[${filters.join(" && ")}] | order(classNumber desc, subject asc) {
      _id,
      title,
      titleEn,
      classNumber,
      subject,
      part,
      language,
      "fileUrl": file.asset->url,
      "coverImageUrl": coverImage.asset->url
    }`;

    const raw = await sanityFetch<any[]>({
      query: q,
      params: { classNumber },
      revalidate: REVALIDATE,
      tags: ["ncertBooks"],
    });

    return raw.map((r) => ({
      id: r._id,
      title: r.title,
      titleEn: r.titleEn,
      classNumber: r.classNumber,
      subject: r.subject,
      part: r.part || undefined,
      language: r.language || "hi",
      fileUrl: r.fileUrl || undefined,
      coverImageUrl: r.coverImageUrl || undefined,
    }));
  }

  async getOfflineBrochureUrl(): Promise<string | null> {
    const query = `*[_type == "offlinePageConfig" && !(_id in path("drafts.**"))][0]{
      "brochureUrl": brochure.asset->url
    }`;
    const result = await sanityFetch<{ brochureUrl?: string }>({
      query,
      revalidate: REVALIDATE,
      tags: ["offlinePageConfig"],
    });
    return result?.brochureUrl || null;
  }

  async listAdConfigs(): Promise<AdConfig[]> {
    const query = `*[_type == "ad" && !(_id in path("drafts.**"))] | order(_createdAt asc) {
      _id,
      titleHi,
      titleEn,
      subtitleHi,
      subtitleEn,
      ctaHi,
      ctaEn,
      href,
      hrefEn,
      "image": image.asset->url
    }`;
    const raw = await sanityFetch<any[]>({
      query,
      revalidate: 60, // short 60s ISR cache for instant dynamic admin updates
      tags: ["ad"],
    });

    if (!raw || raw.length === 0) return [];

    return raw.map((r) => ({
      id: r._id,
      image: r.image || "/images/ads/app-download.png",
      titleHi: r.titleHi || "",
      titleEn: r.titleEn || "",
      subtitleHi: r.subtitleHi || "",
      subtitleEn: r.subtitleEn || "",
      ctaHi: r.ctaHi || "अभी देखें →",
      ctaEn: r.ctaEn || "Learn More →",
      href: r.href || "/",
      hrefEn: r.hrefEn || r.href || "/",
    }));
  }

  async getExamPage(slug: string, locale: Locale): Promise<ExamPage | null> {
    const isHi = locale === "hi";
    const query = `*[_type == "examPage" && slug.current == $slug && !(_id in path("drafts.**"))][0]{
      "id": _id,
      "slug": slug.current,
      title,
      "seoTitle": ${isHi ? "coalesce(seoTitle, seoTitleEn)" : "coalesce(seoTitleEn, seoTitle)"},
      "metaDescription": ${isHi ? "coalesce(metaDescription, metaDescriptionEn)" : "coalesce(metaDescriptionEn, metaDescription)"},
      "h1": ${isHi ? "coalesce(h1, h1En)" : "coalesce(h1En, h1)"},
      summaryEn,
      summaryHi,
      lastUpdated,
      verifiedAgainst,
      "author": author-> {
        "id": _id,
        "slug": coalesce(slug.current, _id),
        nameHi,
        nameEn,
        titleHi,
        titleEn,
        descHi,
        descEn,
        credentials,
        profileUrl,
        sameAs,
        "rawImage": image,
        medium
      },
      keyFacts[]{ label, value, sourceUrl },
      faqs[]{ question, answer },
      pdfs[]{
        title,
        "url": coalesce(url, file.asset->url),
        language
      },
      video,
      relatedLinks[]{ label, href },
      keywords,
      changelog[]{ date, change }
    }`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = await sanityFetch<any>({
      query,
      params: { slug },
      revalidate: REVALIDATE,
      tags: [`examPage:${slug}`, "examPage"],
    });
    if (!raw) return null;

    const rawAuthor = raw.author;
    const author: FacultyProfile | null = rawAuthor
      ? {
          id: rawAuthor.id,
          slug: rawAuthor.slug || rawAuthor.id,
          nameHi: rawAuthor.nameHi || "आकार IAS फैकल्टी",
          nameEn: rawAuthor.nameEn || "Aakar IAS Faculty",
          titleHi: rawAuthor.titleHi || "वरिष्ठ MPPSC मेंटर",
          titleEn: rawAuthor.titleEn || "Senior MPPSC Mentor",
          descHi: rawAuthor.descHi,
          descEn: rawAuthor.descEn,
          credentials: rawAuthor.credentials,
          profileUrl: rawAuthor.profileUrl,
          sameAs: rawAuthor.sameAs,
          image: rawAuthor.rawImage ? (imageUrl(rawAuthor.rawImage, { width: 400, quality: 85 }) ?? undefined) : undefined,
          medium: String(rawAuthor.medium || "").toLowerCase().includes("english") ? "english" : "hindi",
        }
      : null;

    return {
      id: raw.id,
      slug: raw.slug,
      title: raw.title || "",
      seoTitle: raw.seoTitle,
      metaDescription: raw.metaDescription,
      h1: raw.h1,
      summaryEn: raw.summaryEn,
      summaryHi: raw.summaryHi,
      lastUpdated: raw.lastUpdated,
      verifiedAgainst: raw.verifiedAgainst,
      author,
      keyFacts: Array.isArray(raw.keyFacts) ? raw.keyFacts : [],
      faqs: Array.isArray(raw.faqs) ? raw.faqs : [],
      pdfs: Array.isArray(raw.pdfs) ? raw.pdfs : [],
      video: raw.video || null,
      relatedLinks: Array.isArray(raw.relatedLinks) ? raw.relatedLinks : [],
      keywords: Array.isArray(raw.keywords) ? raw.keywords : [],
      changelog: Array.isArray(raw.changelog) ? raw.changelog : [],
    };
  }

  async getFacultyBySlug(slug: string): Promise<FacultyProfile | null> {
    const query = `*[_type == "faculty" && (slug.current == $slug || _id == $slug) && !(_id in path("drafts.**"))][0]{
      "id": _id,
      "slug": coalesce(slug.current, _id),
      nameHi,
      nameEn,
      titleHi,
      titleEn,
      descHi,
      descEn,
      credentials,
      profileUrl,
      sameAs,
      "rawImage": image,
      medium
    }`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r = await sanityFetch<any>({
      query,
      params: { slug },
      revalidate: REVALIDATE,
      tags: ["faculties", `faculty:${slug}`],
    });
    if (!r) return null;

    return {
      id: r.id,
      slug: r.slug || slug,
      nameHi: r.nameHi || "आकार IAS फैकल्टी",
      nameEn: r.nameEn || "Aakar IAS Faculty",
      titleHi: r.titleHi || "वरिष्ठ MPPSC मेंटर",
      titleEn: r.titleEn || "Senior MPPSC Mentor",
      descHi: r.descHi,
      descEn: r.descEn,
      credentials: r.credentials,
      profileUrl: r.profileUrl,
      sameAs: r.sameAs,
      image: r.rawImage ? (imageUrl(r.rawImage, { width: 600, quality: 90 }) ?? undefined) : undefined,
      medium: String(r.medium || "").toLowerCase().includes("english") ? "english" : "hindi",
    };
  }
}
