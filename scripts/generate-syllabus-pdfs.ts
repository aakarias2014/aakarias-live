import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const DOWNLOADS_DIR = path.resolve(process.cwd(), "public/downloads");
const TMP_DIR = path.resolve(process.cwd(), "scratch/pdf-html");

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });

function extractProseHtml(tsxPath: string): string {
  const src = fs.readFileSync(tsxPath, "utf-8");
  const startMarker = `<div className="prose prose-aakar`;
  const startIdx = src.indexOf(startMarker);
  if (startIdx === -1) throw new Error(`Could not find prose block in ${tsxPath}`);
  const openEnd = src.indexOf(">", startIdx) + 1;

  // Find matching closing </div> before </Container>
  const endMarker = "</Container>";
  const containerEnd = src.indexOf(endMarker, openEnd);
  let block = src.slice(openEnd, containerEnd);

  // Trim the last </div>
  const lastDiv = block.lastIndexOf("</div>");
  if (lastDiv !== -1) block = block.slice(0, lastDiv);

  // Strip JSX comments {/* ... */}
  block = block.replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  // Strip React component tags like <ExamPageSummaryAndFacts ... /> and <InlineCounsellingCta ... />
  block = block.replace(/<ExamPageSummaryAndFacts[^>]*\/>/g, "");
  block = block.replace(/<InlineCounsellingCta[^>]*\/>/g, "");
  block = block.replace(/<ExamPageChangelog[^>]*\/>/g, "");
  // Convert JSX className -> class and {" "} -> space
  block = block.replace(/className=/g, "class=");
  block = block.replace(/\{\s*" "\s*\}/g, " ");
  // Convert Next <Link ...> -> <a ...> and </Link> -> </a>
  block = block.replace(/<Link\b/g, "<a");
  block = block.replace(/<\/Link>/g, "</a>");

  return block;
}

function buildHtml({
  lang,
  title,
  heading,
  subheading,
  bodyHtml,
}: {
  lang: "hi" | "en";
  title: string;
  heading: string;
  subheading: string;
  bodyHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    @page {
      size: A4;
      margin: 16mm 14mm 18mm 14mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: "Noto Sans Devanagari", "Kohinoor Devanagari", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      font-size: 9.5pt;
      line-height: 1.55;
      margin: 0;
      padding: 0;
    }
    .doc-header {
      border-bottom: 3px solid #20698f;
      padding-bottom: 10px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .brand { font-size: 16pt; font-weight: 800; color: #0f4461; }
    .brand-sub { font-size: 8.5pt; color: #475569; font-weight: 600; }
    h1 { font-size: 14pt; color: #0f4461; margin: 0 0 4px 0; }
    .sub { font-size: 9.5pt; color: #334155; margin: 0 0 14px 0; }
    h2 {
      font-size: 11.5pt;
      color: #0f4461;
      border-left: 4px solid #20698f;
      padding-left: 8px;
      margin: 16px 0 8px 0;
      page-break-after: avoid;
    }
    h3 {
      font-size: 10pt;
      color: #1e293b;
      margin: 10px 0 4px 0;
      page-break-after: avoid;
    }
    p, li { margin: 4px 0; }
    ul, ol { padding-left: 18px; margin: 6px 0; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 14px 0;
      font-size: 8.8pt;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 6px 8px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #0f4461;
      color: #ffffff;
      font-weight: 700;
    }
    tr:nth-child(even) td { background: #f8fafc; }
    blockquote {
      border-left: 3px solid #20698f;
      background: #f1f5f9;
      padding: 8px 12px;
      margin: 10px 0;
      font-size: 8.8pt;
    }
    a { color: #20698f; text-decoration: none; }
    .doc-footer {
      margin-top: 18px;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      font-size: 8pt;
      color: #475569;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="doc-header">
    <div>
      <div class="brand">AAKAR IAS ACADEMY</div>
      <div class="brand-sub">MPPSC &amp; UPSC Coaching, Indore · aakarias.com</div>
    </div>
    <div class="brand-sub">aakarias.com/mppsc/syllabus</div>
  </div>
  <h1>${heading}</h1>
  <p class="sub">${subheading}</p>
  ${bodyHtml}
  <div class="doc-footer">
    <span>Source: Aakar IAS Indore — https://aakarias.com/mppsc/syllabus</span>
    <span>Official MPPSC Portal: https://mppsc.mp.gov.in</span>
  </div>
</body>
</html>`;
}

const targets = [
  {
    src: "src/app/mppsc/prelims-syllabus/page.tsx",
    outPdf: "mppsc-prelims-syllabus-hindi.pdf",
    lang: "hi" as const,
    title: "MPPSC Prelims Syllabus (Hindi) – Aakar IAS",
    heading: "MPPSC राज्य सेवा प्रारंभिक परीक्षा (Prelims) — सम्पूर्ण सिलेबस (हिंदी)",
    subheading: "Paper I: सामान्य अध्ययन (10 इकाइयाँ) एवं Paper II: CSAT (2026 परीक्षा योजना)",
  },
  {
    src: "src/app/en/mppsc/prelims-syllabus/page.tsx",
    outPdf: "mppsc-prelims-syllabus-english.pdf",
    lang: "en" as const,
    title: "MPPSC Prelims Syllabus (English) – Aakar IAS",
    heading: "MPPSC State Service Preliminary Examination — Complete Syllabus (English)",
    subheading: "Paper I: General Studies (10 Units) & Paper II: General Aptitude Test / CSAT (2026 Scheme)",
  },
  {
    src: "src/app/mppsc/mains-syllabus/page.tsx",
    outPdf: "mppsc-mains-syllabus-hindi.pdf",
    lang: "hi" as const,
    title: "MPPSC Mains Syllabus (Hindi) – Aakar IAS",
    heading: "MPPSC राज्य सेवा मुख्य परीक्षा (Mains) — सम्पूर्ण सिलेबस (हिंदी)",
    subheading: "Paper I से Paper VI (GS 1–4, सामान्य हिंदी एवं निबंध) — 2026 परीक्षा योजना",
  },
  {
    src: "src/app/en/mppsc/mains-syllabus/page.tsx",
    outPdf: "mppsc-mains-syllabus-english.pdf",
    lang: "en" as const,
    title: "MPPSC Mains Syllabus (English) – Aakar IAS",
    heading: "MPPSC State Service Main Examination — Complete Syllabus (English)",
    subheading: "Papers I to VI (GS 1–4, General Hindi & Essay) — 2026 Examination Scheme",
  },
];

for (const t of targets) {
  const bodyHtml = extractProseHtml(path.resolve(process.cwd(), t.src));
  const fullHtml = buildHtml({
    lang: t.lang,
    title: t.title,
    heading: t.heading,
    subheading: t.subheading,
    bodyHtml,
  });
  const htmlPath = path.join(TMP_DIR, `${t.outPdf}.html`);
  const pdfPath = path.join(DOWNLOADS_DIR, t.outPdf);
  fs.writeFileSync(htmlPath, fullHtml, "utf-8");

  execSync(
    `"${CHROME}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfPath}" "file://${htmlPath}"`,
    { stdio: "inherit" },
  );
  console.log(`✔ Generated text-based PDF: ${t.outPdf}`);
}
