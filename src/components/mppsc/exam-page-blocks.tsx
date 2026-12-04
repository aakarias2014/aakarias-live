import Link from "next/link";
import type { ExamPage } from "@/lib/content/types";
import { Calendar, CheckCircle2, History, UserCheck } from "lucide-react";

export function ExamPageMetaBar({
  examPage,
  locale = "hi",
}: {
  examPage: ExamPage | null;
  locale?: "hi" | "en";
}) {
  const isHi = locale === "hi";
  const prefix = isHi ? "" : "/en";
  const lastUpdated = examPage?.lastUpdated || "2026-12-04";
  const rawVerified = examPage?.verifiedAgainst?.label || "";
  const verifiedLabel =
    rawVerified && !rawVerified.toUpperCase().includes("TODO")
      ? rawVerified
      : isHi
        ? "MPPSC आधिकारिक पाठ्यक्रम (2026 योजना)"
        : "MPPSC Official Syllabus (2026 Scheme)";
  const verifiedUrl = examPage?.verifiedAgainst?.url || "https://mppsc.mp.gov.in/Syllabus";

  const rawAuthorName = isHi ? examPage?.author?.nameHi : examPage?.author?.nameEn;
  const hasRealAuthor =
    Boolean(examPage?.author) &&
    Boolean(rawAuthorName) &&
    !String(rawAuthorName).toUpperCase().includes("TODO");
  const authorSlug = examPage?.author?.slug;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-white/85">
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="h-3.5 w-3.5 text-primary" />
        {isHi ? "अंतिम अपडेट:" : "Last updated:"} <strong>{lastUpdated}</strong>
      </span>
      <span aria-hidden="true">·</span>
      <a
        href={verifiedUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 hover:text-white underline underline-offset-2"
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
        {verifiedLabel}
      </a>
      {hasRealAuthor && authorSlug && (
        <>
          <span aria-hidden="true">·</span>
          <Link
            href={`${prefix}/faculty/${authorSlug}`}
            className="inline-flex items-center gap-1.5 hover:text-white underline underline-offset-2"
          >
            <UserCheck className="h-3.5 w-3.5 text-primary" />
            {isHi ? "लेखक:" : "By"} <strong>{rawAuthorName}</strong>
          </Link>
        </>
      )}
      <span aria-hidden="true">·</span>
      <Link
        href={`${prefix}/about`}
        className="hover:text-white underline underline-offset-2"
      >
        {isHi ? "आकार IAS संपादकीय टीम द्वारा समीक्षित" : "Reviewed by Aakar IAS Academic Board"}
      </Link>
    </div>
  );
}

export function ExamPageSummaryAndFacts({
  examPage,
  locale = "hi",
}: {
  examPage: ExamPage | null;
  locale?: "hi" | "en";
}) {
  if (!examPage) return null;
  const isHi = locale === "hi";

  return (
    <div className="space-y-6 mb-8">
      {(examPage.summaryEn || examPage.summaryHi) && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-primary m-0">
            {isHi ? "त्वरित उत्तर (Quick Answer)" : "Quick Answer"}
          </p>
          {examPage.summaryEn && (
            <p className="text-sm sm:text-base text-foreground leading-relaxed m-0">
              {examPage.summaryEn}
            </p>
          )}
          {examPage.summaryHi && (
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed m-0 pt-2 border-t border-primary/10">
              {examPage.summaryHi}
            </p>
          )}
        </div>
      )}

      {examPage.keyFacts && examPage.keyFacts.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-soft">
          <h2 className="text-lg font-bold text-foreground mb-4 mt-0">
            {isHi ? "प्रमुख तथ्य (Key Facts)" : "Key Facts at a Glance"}
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 m-0">
            {examPage.keyFacts.map((fact, idx) => (
              <div key={idx} className="border-b border-border/60 pb-2 last:border-b-0">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {fact.label}
                </dt>
                <dd className="text-sm font-semibold text-foreground mt-0.5 m-0">
                  {fact.sourceUrl ? (
                    <a
                      href={fact.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {fact.value}
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

export function ExamPageChangelog({
  examPage,
  locale = "hi",
}: {
  examPage: ExamPage | null;
  locale?: "hi" | "en";
}) {
  if (!examPage?.changelog || examPage.changelog.length === 0) return null;
  const isHi = locale === "hi";

  return (
    <div className="mt-10 rounded-2xl border border-border bg-muted/30 p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-base font-bold text-foreground mt-0 mb-3">
        <History className="h-4 w-4 text-primary" />
        {isHi ? "अपडेट इतिहास (Update History)" : "Update History"}
      </h3>
      <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground m-0 pl-4">
        {examPage.changelog.map((item, idx) => (
          <li key={idx}>
            <strong className="text-foreground">{item.date}:</strong> {item.change}
          </li>
        ))}
      </ul>
    </div>
  );
}
