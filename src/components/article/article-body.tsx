import { cn } from "@/lib/utils";
import type { Article, ArticleBlock, ArticleSection } from "@/lib/content/types";
import { McqList } from "@/components/article/mcq-list";
import { FaqList } from "@/components/article/faq-list";
import { SourcesList } from "@/components/article/sources-list";
import { ArticleAdRotator } from "@/components/article/article-ad-rotator";
import type { AdConfig } from "@/data/ads";
import { Download, FileText, Tag as TagIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { MobileTableOfContents } from "@/components/article/table-of-contents";

/**
 * Renders the full article body: structured sections (Why In News,
 * Background, Key Highlights, …) + inline blocks.
 */
export function ArticleBody({ article, ads }: { article: Article; ads?: AdConfig[] }) {
  const prelimsHref = article.locale === "en" ? "/en/mppsc/prelims-syllabus" : "/mppsc/prelims-syllabus";
  const syllabusHref = article.locale === "en" ? "/en/mppsc/syllabus" : "/mppsc/syllabus";
  return (
    <div className="prose-aakar space-y-6">
      {article.mppscSyllabusUnit && (
        <div className="not-prose flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <span className="font-medium text-foreground">
            {article.locale === "en" ? (
              <>
                Syllabus Mapping: This topic is covered under{" "}
                <Link href={prelimsHref} className="font-bold text-primary hover:underline">
                  MPPSC Prelims {article.mppscSyllabusUnit}
                </Link>
              </>
            ) : (
              <>
                सिलेबस मैपिंग: यह टॉपिक{" "}
                <Link href={prelimsHref} className="font-bold text-primary hover:underline">
                  MPPSC Prelims {article.mppscSyllabusUnit}
                </Link>{" "}
                में आता है
              </>
            )}
          </span>
          <Link href={syllabusHref} className="text-xs font-semibold text-primary hover:underline">
            {article.locale === "en" ? "Full MPPSC Syllabus →" : "सम्पूर्ण MPPSC सिलेबस →"}
          </Link>
        </div>
      )}
      {((article.tableOfContents && article.tableOfContents.length > 0) || (article.sections && article.sections.length > 0)) && (
        <MobileTableOfContents items={article.tableOfContents} sections={article.sections} locale={article.locale} />
      )}
      {(article.sections || []).map((section, idx) => (
        <ArticleSectionBlock key={section.id || `sec-${idx}`} section={section} />
      ))}

      {article.body && article.body.length > 0 && (
        <div className="space-y-4 my-6">
          {article.body.map((block, i) => (
            <BlockRenderer key={`body-blk-${i}`} block={block} />
          ))}
        </div>
      )}

      {/* Next Related Article Link (और पढ़ें) */}
      {article.nextArticle && (
        <div className="my-8 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4 transition-all hover:bg-primary/10">
          <p className="m-0 text-sm sm:text-base leading-relaxed">
            <span className="font-extrabold text-primary mr-2">
              {article.locale === "hi" ? "और पढ़ें:" : "Read More:"}
            </span>
            <Link
              href={article.nextArticle.href}
              className="font-bold text-foreground hover:text-primary transition-colors hover:underline"
            >
              {article.nextArticle.title}
            </Link>
          </p>
        </div>
      )}

      {/* Inline promotional ad — mobile only (desktop sidebar shows the ad card) */}
      <div className="mt-10 lg:hidden">
        <ArticleAdRotator locale={article.locale} ads={ads} className="max-w-sm mx-auto" />
      </div>

      {article.mcqs && article.mcqs.length > 0 && (
        <div className="mt-12">
          <McqList mcqs={article.mcqs} articleSlug={article.slug} locale={article.locale} />
        </div>
      )}

      {article.faqs && article.faqs.length > 0 && (
        <div className="mt-12">
          <FaqList faqs={article.faqs} locale={article.locale} />
        </div>
      )}

      {article.tags && article.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-2 text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-muted-foreground">
            <TagIcon className="h-4 w-4 shrink-0" />
            {article.locale === "hi" ? "टैग:" : "Tags:"}
          </span>
          <div className="flex flex-wrap gap-2">
            {(article.tags || []).map((tag) => {
              const tagHref = article.locale === "hi" ? `/tag/${tag.slug}` : `/en/tag/${tag.slug}`;
              return (
                <Link
                  key={tag.id}
                  href={tagHref}
                  className="rounded-lg bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary border border-primary/10 hover:bg-primary/10 transition-all duration-200"
                >
                  {tag.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {(article.type === "currentAffairs" || (article.sources && article.sources.length > 0)) && (
        <div className="mt-8">
          <SourcesList
            sources={article.sources || []}
            locale={article.locale}
            isCa={article.type === "currentAffairs"}
          />
        </div>
      )}

      {/* Mobile PDF Download Card — hidden on desktop (sidebar handles desktop) */}
      <div className="mt-10 lg:hidden">
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-foreground p-4 text-background shadow-soft-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="text-sm font-bold">
                {article.locale === "hi" ? "इस लेख का PDF डाउनलोड करें" : "Download Article PDF"}
              </h4>
              <p className="text-[11px] opacity-60">
                {article.locale === "hi" ? "UPSC विशेष नोट्स" : "UPSC Special Notes"}
              </p>
            </div>
          </div>
          <Link
            href={article.locale === "hi" ? "/monthly-pdf" : "/en/monthly-pdf"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-foreground transition-transform active:scale-90"
            aria-label="Download PDF"
          >
            <Download className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ─── Internal: Section block ───────────────────────────────────────── */

function ArticleSectionBlock({ section }: { section: ArticleSection }) {
  const sectionLabel = sectionLabels[section.kind];
  const Icon = sectionLabel?.icon;

  return (
    <section
      id={section.id}
      className="article-section scroll-mt-24"
    >
      {/* Section header with gradient accent line */}
      <div className="mb-8 flex items-center gap-3 pb-3 relative">
        {Icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 shrink-0">
            <Icon className="h-[18px] w-[18px] text-primary" />
          </span>
        )}
        <h2 className="text-[15px] sm:text-xl md:text-2xl font-bold tracking-tight text-foreground m-0">
          {section.title}
        </h2>
        {/* Gradient underline */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-primary/40 via-primary/15 to-transparent" />
      </div>

      <div className="space-y-4">
        {(section.blocks || []).map((block, i) => (
          <BlockRenderer key={`${section.kind}-block-${i}`} block={block} />
        ))}
      </div>
    </section>
  );
}

/* ─── Internal: Block renderer ──────────────────────────────────────── */

/**
 * Helper: Render bold text **...** inside a string segment.
 */
function renderBoldText(text: string, keyPrefix: number): React.ReactNode {
  if (!text) return "";
  if (!text.includes("**")) return text;

  const parts = text.split(/(\*\*[\s\S]*?\*\*)/g);
  const nodes: React.ReactNode[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;

    if (part.startsWith("**") && part.endsWith("**")) {
      const inner = part.slice(2, -2);
      nodes.push(
        <strong key={`b-${keyPrefix}-${i}`} className="font-bold text-foreground">
          {inner}
        </strong>
      );
    } else {
      const cleaned = part.replace(/\*\*/g, "").replace(/(^|\s)\*(\S)/g, "$1$2");
      if (cleaned) {
        nodes.push(cleaned);
      }
    }
  }

  return nodes.length === 1 ? nodes[0] : nodes;
}

/**
 * Helper to strip emojis and hidden invisible watermark characters from text strings.
 */
function stripEmojis(str: string): string {
  if (!str) return "";
  return str
    .replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "")
    .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{1F900}-\u{1F9FF}]|[\u{1FA00}-\u{1FA6F}]|[\u{1FA70}-\u{1FAFF}]/gu, "")
    .replace(/\s+/g, " ");
}

/**
 * Render markdown-formatted text supporting **bold** and [links](url),
 * including links nested inside bold blocks or bold text inside links.
 */
function renderFormattedText(rawText: string): React.ReactNode {
  if (!rawText) return "";
  const text = stripEmojis(rawText);
  if (!text.includes("**") && !text.includes("[")) return text;

  const result: React.ReactNode[] = [];
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plainSegment = text.slice(lastIndex, match.index);
      result.push(renderBoldText(plainSegment, key++));
    }

    const rawLinkText = match[1];
    const linkUrl = match[2];

    result.push(
      <Link
        key={`lnk-${key++}`}
        href={linkUrl}
        className="text-primary font-extrabold underline decoration-primary/60 underline-offset-4 hover:decoration-primary hover:text-primary/80 transition-colors cursor-pointer"
      >
        {renderBoldText(rawLinkText, key++)}
      </Link>
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    const remainingSegment = text.slice(lastIndex);
    result.push(renderBoldText(remainingSegment, key++));
  }

  return result.length === 1 ? result[0] : result;
}

function BlockRenderer({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "paragraph": {
      const text = block.text.trim();
      const firstTwo = text.slice(0, 2);
      const isCallout = ["⚡", "💡", "⚠️", "📌", "🔥"].some((symbol) => text.startsWith(symbol));

      if (isCallout) {
        const isWarning = text.startsWith("⚠️");
        const isTip = text.startsWith("💡") || text.startsWith("⚡");

        return (
          <div
            className={cn(
              "my-3 sm:my-6 rounded-xl sm:rounded-2xl p-3 sm:p-5 border transition-all shadow-soft-xs",
              isWarning
                ? "bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-100"
                : isTip
                ? "bg-primary/5 border-primary/20 text-foreground"
                : "bg-muted/40 border-border text-foreground"
            )}
          >
            <div className="flex gap-2 sm:gap-3 items-start">
              <span className="text-base sm:text-xl shrink-0 mt-0.5 select-none">{firstTwo}</span>
              <div className="text-[13.5px] sm:text-base leading-relaxed font-medium text-foreground/90">
                {renderFormattedText(text.slice(2).trim())}
              </div>
            </div>
          </div>
        );
      }

      return (
        <p className="text-foreground/85 leading-[1.65] sm:leading-[1.85] text-[14px] sm:text-base md:text-[17px] my-2 sm:my-3">
          {renderFormattedText(block.text)}
        </p>
      );
    }

    case "heading":
      return (
        <h3
          id={block.id}
          className="mt-4 sm:mt-8 mb-2 sm:mb-4 text-[14.5px] sm:text-lg md:text-xl font-bold tracking-tight text-foreground border-l-3 sm:border-l-4 border-primary pl-2.5 sm:pl-3 py-0.5 sm:py-1 bg-primary/5 rounded-r-md"
        >
          {block.text}
        </h3>
      );

    case "list":
      return block.ordered ? (
        <ol className="list-none my-3 sm:my-5 space-y-2 sm:space-y-3 pl-0 sm:pl-1">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 sm:gap-3 text-[13.5px] sm:text-base md:text-[16.5px] leading-[1.6] sm:leading-[1.8] text-foreground/90">
              <span className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] sm:text-xs font-bold text-primary mt-0.5 shadow-sm">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">{renderFormattedText(item)}</div>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="list-none my-3 sm:my-5 space-y-2 sm:space-y-3 pl-0 sm:pl-1">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 sm:gap-3 text-[13.5px] sm:text-base md:text-[16.5px] leading-[1.6] sm:leading-[1.8] text-foreground/90">
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-primary shrink-0 mt-2 sm:mt-2.5 shadow-sm" />
              <div className="flex-1 min-w-0">{renderFormattedText(item)}</div>
            </li>
          ))}
        </ul>
      );

    case "quote":
      return (
        <blockquote>
          {block.text}
          {block.cite && (
            <footer className="mt-1 text-sm not-italic text-muted-foreground">— {block.cite}</footer>
          )}
        </blockquote>
      );

    case "image":
      return (
        <figure className="my-8">
          <Image
            src={block.image.url}
            alt={block.image.alt}
            width={block.image.width ?? 800}
            height={block.image.height ?? 450}
            className="w-full h-auto rounded-xl"
            sizes="(max-width: 768px) 100vw, 800px"
          />
          {(block.image.caption || block.image.credit) && (
            <figcaption className="mt-2 text-center text-sm text-muted-foreground">
              {block.image.caption}
              {block.image.credit && (
                <span className="ml-1">Credit: {block.image.credit}</span>
              )}
            </figcaption>
          )}
        </figure>
      );

    case "table": {
      const colCount = block.table.headers?.length || 4;

      const getColWidth = (index: number) => {
        if (colCount === 2) return index === 0 ? "w-[35%]" : "w-[65%]";
        if (colCount === 3) return index === 0 ? "w-[25%]" : index === 1 ? "w-[35%]" : "w-[40%]";
        if (colCount === 4) return index === 0 ? "w-[20%]" : index === 1 ? "w-[22%]" : index === 2 ? "w-[38%]" : "w-[20%]";
        return "w-auto";
      };

      return (
        <div
          className="my-6 w-full max-w-full h-auto min-h-0 max-h-none self-start shrink-0 overflow-hidden rounded-xl border border-sky-300 dark:border-sky-800 shadow-soft bg-card block"
          style={{ height: "auto", minHeight: "0px", flex: "none" }}
        >
          {block.table.caption && (
            <div className="bg-[#0f4461] text-white px-4 py-2.5 text-left text-xs sm:text-sm font-extrabold border-b border-sky-700/60 tracking-wide shrink-0">
              {block.table.caption}
            </div>
          )}
          <div
            className="overflow-x-auto w-full h-auto min-h-0 block"
            style={{ height: "auto", minHeight: "0px", flex: "none" }}
          >
            <table
              className="w-full text-left text-xs sm:text-sm border-collapse h-auto min-h-0"
              style={{ height: "auto", minHeight: "0px", tableLayout: "auto" }}
            >
              <thead className="h-auto min-h-0" style={{ height: "auto", minHeight: "0px" }}>
                <tr
                  className="bg-[#20698f] text-white font-extrabold text-xs sm:text-sm border-b border-sky-700 h-auto min-h-0"
                  style={{ height: "auto", minHeight: "0px" }}
                >
                  {block.table.headers.map((h, i) => (
                    <th
                      key={i}
                      scope="col"
                      className={cn(
                        "px-4 py-3 align-top font-bold border-r border-sky-600/40 last:border-r-0 leading-normal h-auto min-h-0",
                        getColWidth(i)
                      )}
                      style={{ height: "auto", minHeight: "0px" }}
                    >
                      {renderFormattedText(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 bg-card h-auto min-h-0" style={{ height: "auto", minHeight: "0px" }}>
                {block.table.rows.map((row, ri) => (
                  <tr
                    key={ri}
                    className="transition-colors hover:bg-sky-500/5 odd:bg-card even:bg-sky-500/[0.03] h-auto min-h-0"
                    style={{ height: "auto", minHeight: "0px" }}
                  >
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className={cn(
                          "px-4 py-3 align-top text-foreground font-medium border-r border-border/40 last:border-r-0 leading-relaxed text-xs sm:text-sm break-words h-auto min-h-0",
                          getColWidth(ci)
                        )}
                        style={{ height: "auto", minHeight: "0px" }}
                      >
                        {renderFormattedText(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    case "timeline":
      return (
        <div className="my-8 relative border-l-2 border-primary/30 pl-6 space-y-6">
          {block.items.map((item, i) => (
            <div key={i} className="relative">
              <div className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-primary bg-background" />
              <div className="text-xs font-bold uppercase tracking-wide text-primary">{item.date}</div>
              <div className="mt-1 font-semibold text-foreground">{item.title}</div>
              {item.description && (
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              )}
            </div>
          ))}
        </div>
      );

    case "facts":
      return (
        <div className="my-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {block.items.map((fact, i) => (
            <div
              key={i}
              className="group relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-background p-4 sm:p-5 shadow-soft-xs transition-all duration-300 hover:border-primary/40 hover:shadow-soft-md"
            >
              <div className="flex items-center justify-between gap-2 border-b border-primary/15 pb-2 mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                  {renderFormattedText(fact.label)}
                </span>
                <span className="h-2 w-2 rounded-full bg-primary/60 group-hover:scale-125 transition-transform" />
              </div>
              <div className="text-sm sm:text-base font-bold text-foreground leading-relaxed">
                {renderFormattedText(fact.value)}
              </div>
            </div>
          ))}
        </div>
      );

    default:
      return null;
  }
}

/* ─── Section icon mapping ───────────────────────────────────────────── */

import {
  Newspaper,
  History,
  Star,
  ShieldCheck,
  Building2,
  Globe,
  BookOpen,
  PenTool,
  Lightbulb,
  Clock,
  HelpCircle,
} from "lucide-react";
import type { ArticleSectionKind } from "@/lib/content/types";
import type { LucideIcon } from "lucide-react";

type SectionMeta = { label: string; icon: LucideIcon };

const sectionLabels: Record<ArticleSectionKind, SectionMeta> = {
  whyInNews: { label: "Why In News", icon: Newspaper },
  background: { label: "Background", icon: History },
  keyHighlights: { label: "Key Highlights", icon: Star },
  keyAspects: { label: "Key Aspects", icon: Star },
  quickFacts: { label: "Quick Facts", icon: Lightbulb },
  importance: { label: "Importance", icon: ShieldCheck },
  governmentInitiatives: { label: "Government Initiatives", icon: Building2 },
  internationalPerspective: { label: "International Perspective", icon: Globe },
  prelimsPoint: { label: "Prelims Point", icon: BookOpen },
  mainsPoint: { label: "Mains Point", icon: PenTool },
  factsAtAGlance: { label: "Facts At A Glance", icon: Lightbulb },
  timeline: { label: "Timeline", icon: Clock },
  practiceQuestions: { label: "Practice Questions", icon: HelpCircle },
};
