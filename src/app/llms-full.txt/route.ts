import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/site-config";
import { getContentRepository } from "@/lib/content/content-repository";

export const revalidate = 3600;

export async function GET() {
  const base = siteConfig.url;
  let latestCaLinks = "";
  try {
    const repo = await getContentRepository();
    const recent = await repo.listArticles({ locale: "hi", limit: 8 });
    if (recent.items.length > 0) {
      latestCaLinks = recent.items
        .map(
          (a) =>
            `- [${a.title}](${base}/${a.type === "staticGk" ? "general-awareness" : "current-affairs"}/${a.slug}) (${a.date?.slice(0, 10) || ""})`
        )
        .join("\n");
    }
  } catch {
    // fallback cleanly if repository fails during build
  }

  const content = `# Aakar IAS — MPPSC Syllabus & Preparation Reference (Full Context)

Source: ${base}
Organization: Aakar IAS, Indore (Madhya Pradesh) — Est. 2010
Languages: Hindi (default routes) & English (/en/ routes)

---

## 1. MPPSC State Service Examination Overview (Verified 2026 Scheme)
Note: 2027 official MPPSC notice updates are tracked on ${base}/mppsc/syllabus once published by MPPSC (mppsc.mp.gov.in).

### Stage 1: Preliminary Examination (Objective / OMR)
- **Paper 1 — General Studies (सामान्य अध्ययन)**: 100 Questions | 300 Marks | 2 Hours | 10 Units (Merit-deciding for Mains qualification).
- **Paper 2 — General Aptitude Test / CSAT (सामान्य अभिरुचि परीक्षण)**: 100 Questions | 300 Marks | 2 Hours | Qualifying (40% Unreserved / 30% Reserved for State Service; counted in merit for State Forest Service).
- **Negative Marking**: 1/3rd negative marking under the (3R - W) formula (3 marks for each correct answer, 1 mark deducted per wrong answer).

### Stage 2: Mains Examination (Descriptive / Written)
Total Written Marks: **1500 Marks** across 6 Compulsory Papers (all in Hindi or English medium, except Paper 5 & 6 in Hindi):
1. **Paper 1 (GS-I)**: History & Geography — 300 Marks | 3 Hours (Part A: History 150, Part B: Geography 150)
2. **Paper 2 (GS-II)**: Polity, Sociology & Economy — 300 Marks | 3 Hours (Part A: Constitution/Polity/Governance 150, Part B: Sociology 150)
3. **Paper 3 (GS-III)**: Economy, Science & Technology — 300 Marks | 3 Hours (Part A: Economics 150, Part B: Science, Tech & Health 150)
4. **Paper 4 (GS-IV)**: Philosophy, Psychology, Public Administration, Case Studies & Entrepreneurship — 300 Marks | 3 Hours
5. **Paper 5**: General Hindi & Grammar (सामान्य हिंदी एवं व्याकरण) — 200 Marks | 3 Hours
6. **Paper 6**: Hindi Essay & Draft Writing (हिंदी निबंध एवं प्रारूप लेखन) — 100 Marks | 2 Hours

### Stage 3: Interview (Personality Test)
- **Marks**: 185 Marks
- **Final Merit**: 1500 (Mains) + 185 (Interview) = **1685 Marks**

---

## 2. MPPSC Prelims Paper 1 (GS) — 10 Units Summary
- **Unit 1**: History of India (Ancient, Medieval, Modern, Indian Cultural Heritage)
- **Unit 2**: History, Culture & Literature of Madhya Pradesh (Dynasties, Freedom Movement, Arts, Tribes/Festivals)
- **Unit 3**: Geography of India (Physical, Agriculture, Resources, Natural Hazards)
- **Unit 4**: Geography of Madhya Pradesh (Forests, Rivers, Minerals, Climate, Energy, Irrigation)
- **Unit 5**: Constitutional System of India & Madhya Pradesh (Constitution, Parliament, Judiciary, MP Governor/CM/Panchayati Raj)
- **Unit 6**: Economy of India & Madhya Pradesh (MP GDP/Schemes, RBI, NITI Aayog, Foreign Trade, SDGs)
- **Unit 7**: Science, Environment & Health (Basic Sciences, Space/ISRO, Environment, Nutrition, Diseases)
- **Unit 8**: International, National & Madhya Pradesh Current Events
- **Unit 9**: Information & Communication Technology (ICT, AI, Robotics, Cyber Security, E-Governance)
- **Unit 10**: Tribes of Madhya Pradesh — Heritage, Folk Culture & Folk Literature (PVTG, Constitutional Provisions, Tribal Personalities)

---

## 3. Canonical URLs & Downloads
- Main Hub (HI): ${base}/mppsc/syllabus
- Main Hub (EN): ${base}/en/mppsc/syllabus
- Prelims Syllabus (HI): ${base}/mppsc/prelims-syllabus
- Prelims Syllabus (EN): ${base}/en/mppsc/prelims-syllabus
- Mains Syllabus (HI): ${base}/mppsc/mains-syllabus
- Mains Syllabus (EN): ${base}/en/mppsc/mains-syllabus
- Prelims PDF (HI): ${base}/downloads/mppsc-prelims-syllabus-hindi.pdf
- Prelims PDF (EN): ${base}/downloads/mppsc-prelims-syllabus-english.pdf
- Mains PDF (HI): ${base}/downloads/mppsc-mains-syllabus-hindi.pdf
- Mains PDF (EN): ${base}/downloads/mppsc-mains-syllabus-english.pdf
- Previous Year Papers: ${base}/mppsc/previous-year-papers
- MPPSC Notes: ${base}/mppsc-notes
- MPPSC Current Affairs: ${base}/mppsc-current-affairs
- Booklist & NCERTs: ${base}/mppsc/books-and-ncert-list

${latestCaLinks ? `---\n\n## 4. Recent MPPSC Current Affairs & Notes\n${latestCaLinks}\n` : ""}`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
