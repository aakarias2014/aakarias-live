import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/site-config";

export const revalidate = 3600;

export async function GET() {
  const base = siteConfig.url;
  const content = `# Aakar IAS (आकार IAS) — Indore, Madhya Pradesh

> Official educational platform of Aakar IAS (Indore), providing verified MPPSC & UPSC Civil Services syllabi, bilingual (Hindi & English) study notes, daily current affairs, previous year question papers (PYQs), toppers' answer copies, and test series.

## MPPSC Syllabus Hubs (Bilingual: Hindi & English)
- [MPPSC Syllabus 2026-27 (Hindi)](${base}/mppsc/syllabus): Complete MPPSC State Service Exam plan, Prelims (GS 10 Units + CSAT) & Mains (Papers 1–6) overview, marking scheme, and free PDFs.
- [MPPSC Syllabus 2026-27 (English)](${base}/en/mppsc/syllabus): Complete English-medium MPPSC State Service Exam syllabus, pattern, and PDF downloads.
- [MPPSC Prelims Syllabus (Hindi)](${base}/mppsc/prelims-syllabus): Detailed unit-by-unit breakdown of MPPSC Prelims Paper 1 (General Studies, 10 Units) & Paper 2 (CSAT).
- [MPPSC Prelims Syllabus (English)](${base}/en/mppsc/prelims-syllabus): English-medium unit-by-unit breakdown of MPPSC Prelims GS & CSAT.
- [MPPSC Mains Syllabus (Hindi)](${base}/mppsc/mains-syllabus): Detailed paper-wise syllabus for MPPSC Mains GS 1–4, General Hindi (Paper 5), and Essay (Paper 6).
- [MPPSC Mains Syllabus (English)](${base}/en/mppsc/mains-syllabus): English-medium paper-wise breakdown for MPPSC Mains Papers 1–6.

## Official Syllabus PDFs (Aakar IAS)
- [MPPSC Prelims Syllabus PDF (Hindi)](${base}/downloads/mppsc-prelims-syllabus-hindi.pdf)
- [MPPSC Prelims Syllabus PDF (English)](${base}/downloads/mppsc-prelims-syllabus-english.pdf)
- [MPPSC Mains Syllabus PDF (Hindi)](${base}/downloads/mppsc-mains-syllabus-hindi.pdf)
- [MPPSC Mains Syllabus PDF (English)](${base}/downloads/mppsc-mains-syllabus-english.pdf)

## Preparation Resources & Topic Clusters
- [MPPSC Notes (Hindi)](${base}/mppsc-notes): Unit-wise static GK and MP-specific notes.
- [MPPSC Current Affairs (Hindi)](${base}/mppsc-current-affairs): Daily Madhya Pradesh & national current affairs mapped to MPPSC units.
- [MPPSC Previous Year Papers (PYQs)](${base}/mppsc/previous-year-papers): Past MPPSC Prelims & Mains question papers.
- [MPPSC Toppers' Answer Copies](${base}/mppsc/toppers-copy): Evaluated Mains answer booklets from selected candidates.
- [MPPSC Booklist & NCERT Guide](${base}/mppsc/books-and-ncert-list): Recommended books and NCERTs for Prelims & Mains.
- [MPPSC Mains Answer Writing](${base}/mppsc-mains-answer-writing): Daily answer writing practice and model answers.
- [MPPSC Test Series](${base}/test-series): Prelims & Mains test schedules and evaluation.
- [Online Courses](${base}/online-courses) & [Offline Coaching in Indore](${base}/offline-courses)

## Machine-Readable Feeds
- [Full Context for LLMs](${base}/llms-full.txt)
- [XML Sitemap](${base}/sitemap.xml)
- [PDF Sitemap](${base}/sitemap-pdfs.xml)
- [RSS Feed](${base}/rss.xml)
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
