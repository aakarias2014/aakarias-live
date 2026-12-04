import { getContentRepository } from "@/lib/content/content-repository";
import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Breadcrumb } from "@/components/content/breadcrumb";
import { InlineCounsellingCta } from "@/components/mppsc/inline-counselling-cta";
import {
  ExamPageMetaBar,
  ExamPageSummaryAndFacts,
  ExamPageChangelog,
} from "@/components/mppsc/exam-page-blocks";
import {
  MppscStructureInfographic,
  LiteYouTubeVideo,
  MppscAeoOverlapAndStrategy,
} from "@/components/mppsc/syllabus-aeo-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, articleJsonLd, faqJsonLd, jsonLdGraph } from "@/lib/seo/jsonld";
import { siteConfig } from "@/lib/site-config";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

export async function generateMetadata(): Promise<Metadata> {
  const repo = await getContentRepository();
  const examPage = await repo.getExamPage("mppsc-syllabus", "hi");
  return buildMetadata({
    title: examPage?.seoTitle || "MPPSC Syllabus 2026-27 (एमपीपीएससी सिलेबस): Prelims & Mains Exam Pattern PDF",
    description:
      examPage?.metaDescription ||
      "MPPSC Syllabus 2026-27 PDF Download: प्रारंभिक परीक्षा (GS 10 इकाइयाँ व CSAT) और मुख्य परीक्षा (Paper 1-6) का सम्पूर्ण सिलेबस। नि:शुल्क PDF डाउनलोड करें।",
    path: "/mppsc/syllabus",
    keywords: examPage?.keywords?.length
      ? examPage.keywords
      : [
          "mppsc syllabus",
          "mppsc syllabus 2026-27",
          "mppsc syllabus 2027",
          "mppsc syllabus 2026 pdf",
          "mppsc prelims syllabus",
          "mppsc mains syllabus",
          "mppsc syllabus in hindi",
          "एमपीपीएससी सिलेबस",
          "MPPSC परीक्षा पैटर्न",
        ],
    type: "article",
    publishedTime: "2026-01-05",
    modifiedTime: examPage?.lastUpdated || "2026-12-04",
    category: "MPPSC",
  });
}

const faqs = [
  {
    question: "MPPSC Syllabus 2026-27 में क्या मुख्य बदलाव हुए हैं?",
    answer:
      "आधिकारिक MPPSC 2026 परीक्षा योजना में प्रारंभिक परीक्षा में (3R - W) नेगेटिव मार्किंग पद्धति (100 प्रश्न, 300 अंक प्रति पेपर) लागू की गई है। मुख्य परीक्षा में कुल 6 प्रश्नपत्र (1500 अंक) हैं, जिनमें GS 4 में केस स्टडी, उद्यमिता और दर्शनशास्त्र-प्रबंधन तथा समसामयिक मध्यप्रदेश विकास शामिल हैं।",
  },
  {
    question: "MPPSC Prelims में कितने पेपर होते हैं और क्या नेगेटिव मार्किंग है?",
    answer:
      "MPPSC Prelims में 2 वस्तुनिष्ठ प्रश्नपत्र होते हैं: Paper 1 (सामान्य अध्ययन - 10 इकाइयाँ) और Paper 2 (CSAT)। प्रत्येक पेपर में 100 प्रश्न (300 अंक) होते हैं तथा (3R - W) पद्धति से 1/3 नेगेटिव मार्किंग लागू है। राज्य प्रशासनिक सेवा हेतु CSAT केवल अर्हकारी (Qualifying) है।",
  },
  {
    question: "MPPSC Mains परीक्षा में कुल कितने अंक और कितने प्रश्नपत्र होते हैं?",
    answer:
      "MPPSC मुख्य परीक्षा में कुल 6 अनिवार्य वर्णनात्मक प्रश्नपत्र होते हैं जिनका योग 1500 अंक होता है (GS-1: 300, GS-2: 300, GS-3: 300, GS-4: 300, सामान्य हिंदी: 200, हिंदी निबंध: 100)। इसके बाद 185 अंकों का साक्षात्कार होता है, जिससे अंतिम मेरिट 1685 अंकों पर बनती है।",
  },
  {
    question: "MPPSC Syllabus PDF हिंदी व अंग्रेजी में निःशुल्क कैसे डाउनलोड करें?",
    answer:
      "अभ्यर्थी आकार IAS की आधिकारिक वेबसाइट aakarias.com/mppsc/syllabus से MPPSC Prelims 10 Units PDF और Mains Paper 1-6 Full Syllabus PDF (Hindi व English दोनों माध्यमों में) बिना किसी शुल्क के सीधे एक क्लिक में डाउनलोड कर सकते हैं।",
  },
  {
    question: "MPPSC Prelims Paper 1 की 10वीं इकाई (Unit 10) में क्या-क्या विषय हैं?",
    answer:
      "Prelims Unit 10 विशेष रूप से 'मध्यप्रदेश की जनजातियाँ — विरासत, लोक संस्कृति एवं लोक साहित्य' पर केंद्रित है। इसमें जनजातियों का भौगोलिक विस्तार, विशेष पिछड़ी जनजातियाँ (PVTG), संवैधानिक प्रावधान, कल्याणकारी योजनाएँ, लोक कला और स्वतंत्रता संग्राम में जनजातीय नायकों का योगदान शामिल है।",
  },
  {
    question: "MPPSC Prelims पास करने के लिए कितने प्रतिशत अंक आवश्यक हैं?",
    answer:
      "MPPSC Prelims Paper 2 (CSAT) में अर्हता प्राप्त करने के लिए अनारक्षित वर्ग को न्यूनतम 40% तथा आरक्षित वर्ग (SC/ST/OBC/EWS/दिव्यांग) को न्यूनतम 30% अंक आवश्यक हैं। अंतिम कट-ऑफ केवल Paper 1 (सामान्य अध्ययन) के अंकों के आधार पर निर्धारित होती है।",
  },
  {
    question: "क्या MPPSC Mains में कोई वैकल्पिक विषय (Optional Subject) होता है?",
    answer:
      "नहीं, MPPSC राज्य सेवा मुख्य परीक्षा में कोई वैकल्पिक विषय (Optional Subject) नहीं होता है। सभी अभ्यर्थियों के लिए सामान्य अध्ययन के 4 पेपर (GS 1 से 4), Paper 5 (सामान्य हिंदी) और Paper 6 (हिंदी निबंध एवं प्रारूप लेखन) अनिवार्य होते हैं।",
  },
  {
    question: "MPPSC परीक्षा में मध्यप्रदेश-विशेष (MP GK) का कितना वेटेज रहता है?",
    answer:
      "MPPSC प्रारंभिक एवं मुख्य परीक्षा दोनों में लगभग 35% से 40% प्रश्न सीधे मध्यप्रदेश के इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था, जनजातियों और समसामयिकी से पूछे जाते हैं। Prelims Unit 2, 4, 5, 6 और 10 MP-विशेष तैयारी के लिए सर्वाधिक स्कोरिंग इकाइयाँ हैं।",
  },
  {
    question: "MPPSC Mains Paper 5 और Paper 6 किस माध्यम में लिखने होते हैं?",
    answer:
      "MPPSC मुख्य परीक्षा के GS-1, GS-2, GS-3 और GS-4 प्रश्नपत्र अभ्यर्थी हिंदी या अंग्रेजी किसी भी माध्यम में लिख सकते हैं। किंतु Paper 5 (सामान्य हिंदी एवं व्याकरण - 200 अंक) और Paper 6 (हिंदी निबंध एवं प्रारूप लेखन - 100 अंक) केवल हिंदी में ही लिखे जाते हैं।",
  },
  {
    question: "MPPSC और UPSC के सिलेबस में क्या मुख्य अंतर है?",
    answer:
      "UPSC की तुलना में MPPSC सिलेबस में मध्यप्रदेश के इतिहास, भूगोल, अर्थव्यवस्था और जनजातीय संस्कृति (Unit 10) का गहन वेटेज है, तथा MPPSC Mains में कोई वैकल्पिक विषय नहीं होता। भारतीय राजव्यवस्था, भूगोल, इतिहास और विज्ञान के मुख्य आधार दोनों परीक्षाओं में समान हैं।",
  },
];

export default async function MppscSyllabus2026Page() {
  const repo = await getContentRepository();
  const [syllabus, examPage] = await Promise.all([
    repo.getSyllabusPage("syllabus-2026", "hi"),
    repo.getExamPage("mppsc-syllabus", "hi"),
  ]);

  if (syllabus && syllabus.papers) {
    return (
      <>
        <section className="relative overflow-hidden bg-secondary text-secondary-foreground">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--primary)_0%,_transparent_50%)] opacity-20" />
          <Container size="wide" className="relative py-16 sm:py-20">
            <div className="max-w-3xl">
              <span className="inline-block rounded-full bg-primary/15 px-4 py-1 text-sm font-semibold text-primary">
                {syllabus.exam} Syllabus {syllabus.year}
              </span>
              <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {syllabus.title}
              </h1>
            </div>
          </Container>
        </section>

        <Section className="pb-0 pt-8">
          <Container size="wide">
            <Breadcrumb items={[{ name: "MPPSC", href: "/mppsc" }, { name: "Syllabus" }]} />
          </Container>
        </Section>

        <Section>
          <Container size="narrow">
            <div className="prose prose-aakar dark:prose-invert max-w-none">
              {syllabus.papers.map((paper: any, pi: number) => (
                <div key={pi} className="space-y-6 mb-12">
                  <h2 className="text-2xl font-bold border-b pb-2">{paper.paperTitle}</h2>
                  {paper.units && paper.units.map((unit: any, ui: number) => (
                    <div key={ui} className="space-y-2 my-6">
                      <h3 className="text-xl font-semibold text-primary">
                        {unit.unitNumber}: {unit.unitTitle}
                      </h3>
                      {unit.details && <p className="leading-relaxed whitespace-pre-line text-foreground/80">{unit.details}</p>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Container>
        </Section>
      </>
    );
  }

  const pageUrl = `${siteConfig.url}/mppsc/syllabus`;

  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", url: siteConfig.url },
    { name: "MPPSC", url: `${siteConfig.url}/mppsc` },
    { name: "Syllabus 2026", url: pageUrl },
  ]);

  const realAuthor =
    examPage?.author && !String(examPage.author.nameEn || "").toUpperCase().includes("TODO")
      ? examPage.author
      : undefined;

  const article = {
    ...articleJsonLd({
      title: examPage?.h1 || "MPPSC Syllabus 2026-27 (एमपीपीएससी सिलेबस): Prelims & Mains Exam Pattern + Hindi/English PDF",
      description:
        examPage?.metaDescription ||
        "MPPSC राज्य सेवा परीक्षा का पूर्ण पैटर्न एवं सिलेबस — प्रारंभिक, मुख्य एवं साक्षात्कार।",
      url: pageUrl,
      image: `${siteConfig.url}/api/og?title=MPPSC+Syllabus+2026-27&category=MPPSC&lang=hi&type=article`,
      datePublished: "2026-01-05",
      dateModified: examPage?.lastUpdated || "2026-12-04",
      authorName: realAuthor?.nameEn,
      authorUrl: realAuthor?.slug ? `${siteConfig.url}/faculty/${realAuthor.slug}` : undefined,
      authorSameAs: realAuthor?.sameAs,
      keywords: examPage?.keywords?.length
        ? examPage.keywords
        : [
            "MPPSC Syllabus 2026-27",
            "MPPSC Syllabus 2027",
            "एमपीपीएससी सिलेबस",
            "MPPSC Prelims",
            "MPPSC Mains",
          ],
      inLanguage: "hi-IN",
      alternates: { hi: pageUrl, en: `${siteConfig.url}/en/mppsc/syllabus` },
    }),
    citation: "https://mppsc.mp.gov.in/Syllabus",
    about: { "@type": "Thing", name: "MPPSC State Service Examination" },
  };

  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-secondary text-secondary-foreground">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--primary)_0%,_transparent_50%)] opacity-20" />
        <Container size="wide" className="relative py-16 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-block rounded-full bg-primary/15 px-4 py-1 text-sm font-semibold text-primary">
              MPPSC Syllabus 2026-27
            </span>
            <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {examPage?.h1 || "MPPSC Syllabus 2026-27 (एमपीपीएससी सिलेबस): Prelims & Mains Exam Pattern + Hindi/English PDF"}
            </h1>
            <ExamPageMetaBar examPage={examPage} locale="hi" />
            <p className="mt-4 text-pretty text-lg text-white/75">
              मध्यप्रदेश लोक सेवा आयोग (MPPSC) द्वारा जारी नवीनतम 2026 परीक्षा योजना — प्रारंभिक परीक्षा (GS 10 इकाइयाँ व CSAT) एवं मुख्य परीक्षा (Paper 1-6)।
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/downloads/mppsc-prelims-syllabus-hindi.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-md transition hover:bg-primary/90"
              >
                📥 MPPSC Prelims Syllabus (Hindi PDF)
              </a>
              <a
                href="/downloads/mppsc-prelims-syllabus-english.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-sky-700"
              >
                📥 MPPSC Prelims Syllabus (English PDF)
              </a>
              <a
                href="/downloads/mppsc-mains-syllabus-hindi.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
              >
                📥 MPPSC Mains Syllabus (Hindi PDF)
              </a>
              <a
                href="/downloads/mppsc-mains-syllabus-english.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700"
              >
                📥 MPPSC Mains Syllabus (English PDF)
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* ─── Dedicated Sub-Hub Fast Navigation Cards ────────────────────── */}
      <section className="py-6 bg-muted/40 border-b">
        <Container size="wide">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/mppsc/prelims-syllabus"
              className="flex items-center justify-between p-5 rounded-xl border border-primary/20 bg-background shadow-sm hover:border-primary hover:shadow-md transition group"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">प्रारंभिक परीक्षा</span>
                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition mt-1">
                  MPPSC Prelims Syllabus 2026 (10 इकाइयाँ) →
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  GS Paper 1 (10 Units) व CSAT Paper 2 का विस्तृत विवरण व PDF
                </p>
              </div>
            </Link>
            <Link
              href="/mppsc/mains-syllabus"
              className="flex items-center justify-between p-5 rounded-xl border border-primary/20 bg-background shadow-sm hover:border-primary hover:shadow-md transition group"
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">मुख्य परीक्षा</span>
                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition mt-1">
                  MPPSC Mains Syllabus 2026 (Paper 1 से 6) →
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  GS-1, 2, 3, 4, सामान्य हिंदी व निबंध 1500 अंकों का पूरा विवरण व PDF
                </p>
              </div>
            </Link>
          </div>
        </Container>
      </section>

      {/* ─── Breadcrumb ───────────────────────────────────────────────── */}
      <Section className="pb-0 pt-8">
        <Container size="wide">
          <Breadcrumb
            items={[
              { name: "MPPSC", href: "/mppsc" },
              { name: "Syllabus 2026" },
            ]}
          />
        </Container>
      </Section>

      {/* ─── Content ──────────────────────────────────────────────────── */}
      <Section>
        <Container size="narrow">
          <div className="prose prose-aakar dark:prose-invert max-w-none">
            <ExamPageSummaryAndFacts examPage={examPage} locale="hi" />
            {/* ───────────────────────────────────────────────────────────
                 Three stages overview
                ─────────────────────────────────────────────────────────── */}
            <p>
              राज्य सेवा परीक्षा 2026 <strong>तीन क्रमिक चरणों</strong> में संपन्न होगी:
            </p>
            <ol>
              <li>
                <strong>राज्य सेवा प्रारंभिक परीक्षा</strong> — वस्तुनिष्ठ प्रश्न (O.M.R. शीट आधारित)
              </li>
              <li>
                <strong>राज्य सेवा मुख्य परीक्षा</strong> — लिखित / वर्णनात्मक
              </li>
              <li>
                <strong>साक्षात्कार</strong>
              </li>
            </ol>

            <InlineCounsellingCta locale="hi" />

            <MppscStructureInfographic locale="hi" />
            <LiteYouTubeVideo video={examPage?.video} />

            <hr />

            {/* ═══════════════════════════════════════════════════════════
                 1. PRELIMINARY EXAM PATTERN
                ═══════════════════════════════════════════════════════════ */}
            <h2 id="prelims-pattern">1. प्रारंभिक परीक्षा पैटर्न (MPPSC Prelims Exam Pattern)</h2>
            <p>
              MPPSC प्रारंभिक परीक्षा (Stage 1) वस्तुनिष्ठ OMR आधारित स्क्रीनिंग परीक्षा है जिसमें <strong>दो प्रश्नपत्र</strong> (Paper 1: सामान्य अध्ययन व Paper 2: CSAT, प्रत्येक 300 अंक) होते हैं:
            </p>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>प्रश्नपत्र</th>
                    <th>विषय</th>
                    <th>अवधि</th>
                    <th>पूर्णांक</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>प्रथम प्रश्नपत्र</td>
                    <td>सामान्य अध्ययन</td>
                    <td>2 घंटे</td>
                    <td>300</td>
                  </tr>
                  <tr>
                    <td>द्वितीय प्रश्नपत्र</td>
                    <td>सामान्य अभिरुचि परीक्षण</td>
                    <td>2 घंटे</td>
                    <td>300</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>प्रमुख नियम</h3>
            <ul>
              <li>
                प्रारंभिक परीक्षा केवल मुख्य परीक्षा हेतु <strong>पात्रता निर्धारित करने (Eligibility Test)</strong> के रूप में ली जाती है। इसमें प्राप्त अंकों के आधार पर अभ्यर्थियों को मुख्य परीक्षा हेतु योग्य/अर्ह घोषित किया जाता है। <strong>अंतिम चयन सूची केवल मुख्य परीक्षा तथा साक्षात्कार में प्राप्त अंकों के आधार पर बनाई जाएगी।</strong>
              </li>
              <li>
                दोनों प्रश्नपत्र वस्तुनिष्ठ (बहुविकल्पीय) होंगे। प्रत्येक प्रश्न के लिए चार संभावित उत्तर A, B, C और D में दिए जाएँगे, जिनमें से एक उत्तर सही होगा। अभ्यर्थी को OMR शीट में केवल एक उत्तर पर गोला काला कर चिह्नित करना होगा।
              </li>
              <li>
                प्रत्येक प्रश्नपत्र में <strong>3-3 अंकों के 100 प्रश्न</strong> होंगे।
              </li>
              <li>
                <strong>ऋणात्मक मूल्यांकन (Negative Marking) लागू है</strong> — मूल्यांकन <strong>(3R − W)</strong> पद्धति से होगा, जहाँ <strong>R = सही उत्तरों की संख्या</strong> तथा <strong>W = गलत उत्तरों की संख्या</strong> है। प्रत्येक सही उत्तर पर 3 अंक दिए जाएँगे एवं <strong>प्रत्येक गलत उत्तर पर 1 अंक काटा जाएगा</strong>।
              </li>
              <li>
                प्रत्येक प्रश्नपत्र हिन्दी तथा अंग्रेजी <strong>दोनों में</strong> होगा। द्वितीय प्रश्नपत्र के <strong>बिन्दु क्रमांक 7 (&ldquo;हिन्दी भाषा में बोधगम्यता कौशल&rdquo;)</strong> के प्रश्न <strong>सिर्फ हिन्दी भाषा में</strong> होंगे।
              </li>
              <li>
                परीक्षा उपरांत आयोग की वेबसाइट <strong>https://mppsc.mp.gov.in</strong> पर मॉडल उत्तर कुंजी प्रकाशित होगी। आपत्तियाँ <strong>05 दिवस</strong> की अवधि में निर्धारित शुल्क सहित केवल ऑनलाइन पोर्टल के माध्यम से प्रस्तुत की जा सकेंगी। 05 दिवस के पश्चात किसी भी अभ्यावेदन पर विचार नहीं किया जाएगा।
              </li>
            </ul>

            <h3>Qualifying Marks (प्रारंभिक → मुख्य परीक्षा)</h3>
            <p>
              मुख्य परीक्षा हेतु लघुसूचीकृत अभ्यर्थियों की संख्या कुल रिक्त पदों की संख्या के <strong>अधिकतम 20 गुना</strong> होगी। प्रवर्गवार समान अंक प्राप्त उम्मीदवारों को भी मुख्य परीक्षा हेतु अर्ह घोषित किया जाएगा।
            </p>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>श्रेणी</th>
                    <th>न्यूनतम अर्हकारी प्रतिशत (प्रत्येक प्रश्नपत्र)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>अनारक्षित (अनारक्षित महिला सहित)</td>
                    <td>40%</td>
                  </tr>
                  <tr>
                    <td>अनुसूचित जाति / जनजाति / OBC / EWS / दिव्यांगजन</td>
                    <td>30%</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <blockquote>
              <p>
                <strong>विशेष:</strong> प्रारंभिक परीक्षा का द्वितीय प्रश्नपत्र केवल अर्हकारी स्वरूप का है। इसमें प्राप्त अंकों को प्रारंभिक परीक्षा-परिणाम हेतु गुणानुक्रम-निर्धारण में <strong>शामिल नहीं</strong> किया जाएगा। राज्य वन सेवा प्रारंभिक परीक्षा का पाठ्यक्रम राज्य सेवा प्रारंभिक परीक्षा के समान ही है; परंतु <strong>राज्य वन सेवा की मेरिट सूची प्रथम व द्वितीय दोनों प्रश्नपत्रों के प्राप्तांकों को जोड़कर</strong> तैयार की जाएगी।
              </p>
            </blockquote>

            <hr />

            {/* ═══════════════════════════════════════════════════════════
                 2. PRELIMINARY EXAM SYLLABUS
                ═══════════════════════════════════════════════════════════ */}
            <h2 id="prelims-syllabus">2. प्रारंभिक परीक्षा — पाठ्यक्रम</h2>

            {/* Paper I */}
            <h3 id="paper-i-gs">प्रथम प्रश्नपत्र — सामान्य अध्ययन</h3>

            <h4>1. भारत का इतिहास</h4>
            <ul>
              <li>
                <strong>संकल्पना एवं विचार</strong> — प्राचीन भारतीय ज्ञान परंपरा, भारतवर्ष, वेद, उपनिषद्, आरण्यक, ब्राह्मण ग्रंथ, षड्दर्शन, स्मृतियाँ, ऋत सभा-समिति, गणतंत्र, वर्णाश्रम, पुरुषार्थ, ऋण संस्कार, पंचमहायज्ञ/यज्ञ, कर्म का सिद्धांत, बोधिसत्व, तीर्थंकर।
              </li>
              <li>
                प्राचीन एवं मध्यकालीन भारत के इतिहास की प्रमुख विशेषताएँ, घटनाएँ एवं उनकी प्रशासनिक, सामाजिक तथा आर्थिक व्यवस्थाएँ।
              </li>
              <li>भारत की सांस्कृतिक विरासत — कला प्रारूप, साहित्य, पर्व एवं उत्सव।</li>
              <li>19वीं एवं 20वीं शताब्दी में सामाजिक तथा धार्मिक सुधार आंदोलन।</li>
              <li>स्वतंत्रता संघर्ष एवं भारतीय राष्ट्रीय आंदोलन।</li>
              <li>स्वतंत्रता के पश्चात् भारत का एकीकरण एवं पुनर्गठन।</li>
            </ul>

            <h4>2. मध्यप्रदेश का इतिहास, संस्कृति एवं साहित्य</h4>
            <ul>
              <li>मध्यप्रदेश के इतिहास की महत्त्वपूर्ण घटनाएँ, प्रमुख राजवंश।</li>
              <li>स्वतंत्रता आंदोलन में मध्यप्रदेश का योगदान।</li>
              <li>मध्यप्रदेश की प्रमुख कला एवं स्थापत्य कला।</li>
              <li>मध्यप्रदेश की प्रमुख जनजातियाँ एवं उनकी बोलियाँ।</li>
              <li>मध्यप्रदेश के प्रमुख त्योहार, लोक संगीत, लोक कलाएँ एवं लोक-साहित्य।</li>
              <li>मध्यप्रदेश के प्रमुख साहित्यकार एवं उनकी कृतियाँ।</li>
              <li>मध्यप्रदेश के प्रमुख धार्मिक, सांस्कृतिक एवं पुरातात्विक पर्यटन स्थल।</li>
              <li>मध्यप्रदेश में विश्व धरोहर स्थल।</li>
              <li>मध्यप्रदेश के प्रमुख जनजातीय व्यक्तित्व।</li>
            </ul>

            <h4>3. भारत का भूगोल</h4>
            <ul>
              <li>पर्वत, पहाड़ियाँ, पठार, नदियाँ और झीलें।</li>
              <li>
                जलवायु घटनाएँ — अल-नीनो, ला-नीना, दक्षिणी दोलन, पश्चिमी विक्षोभ, जलवायु परिवर्तन के परिणाम।
              </li>
              <li>प्राकृतिक संसाधन — वन, खनिज, जल संसाधन।</li>
              <li>प्रमुख फसलें, खाद्य सुरक्षा, हरित क्रांति, दूसरी हरित क्रांति की रणनीतियाँ।</li>
              <li>ऊर्जा के पारंपरिक और गैर-पारंपरिक स्रोत।</li>
              <li>भारत में प्राकृतिक खतरे और आपदाएँ, भारत में प्रमुख चक्रवात।</li>
              <li>जनसंख्या वृद्धि, वितरण एवं घनत्व, ग्रामीण-नगरीय प्रवास।</li>
            </ul>

            <h4>4. मध्यप्रदेश का भूगोल</h4>
            <ul>
              <li>वन, वनोपज, नदियाँ, पहाड़ियाँ और पठार।</li>
              <li>जलवायु — ऋतुएँ, तापमान, वर्षा।</li>
              <li>प्राकृतिक संसाधन — मिट्टियाँ, प्रमुख खनिज संसाधन।</li>
              <li>प्रमुख फसलें, जल संसाधन, सिंचाई और सिंचाई परियोजनाएँ।</li>
              <li>ऊर्जा के पारंपरिक और गैर-पारंपरिक स्रोत।</li>
              <li>मध्यप्रदेश के प्रमुख उद्योग।</li>
              <li>जनसंख्या वृद्धि, वितरण एवं घनत्व, नगरीकरण।</li>
            </ul>

            <h4>5. भारत एवं मध्यप्रदेश की संवैधानिक व्यवस्था</h4>
            <ul>
              <li>संविधान सभा।</li>
              <li>संघीय कार्यपालिका, राष्ट्रपति एवं संसद।</li>
              <li>सर्वोच्च न्यायालय एवं न्यायिक व्यवस्था।</li>
              <li>संवैधानिक संशोधन।</li>
              <li>नागरिकों के मौलिक अधिकार, कर्तव्य एवं राज्य के नीति-निदेशक सिद्धांत।</li>
              <li>राष्ट्रीय एवं प्रादेशिक संवैधानिक/सांविधिक आयोग एवं संस्थाएँ।</li>
              <li>मध्यप्रदेश की संवैधानिक व्यवस्था (राज्यपाल, मंत्रिमंडल, विधानसभा, उच्च न्यायालय)।</li>
              <li>मध्यप्रदेश में त्रिस्तरीय पंचायतीराज एवं नगरीय प्रशासन व्यवस्था।</li>
              <li>मध्यप्रदेश में सुशासन (अभिशासन व्यवस्था)।</li>
            </ul>

            <h4>6. भारत एवं मध्यप्रदेश की अर्थव्यवस्था</h4>
            <ul>
              <li>भारतीय अर्थव्यवस्था में मध्यप्रदेश की वर्तमान स्थिति।</li>
              <li>मध्यप्रदेश की जनसंख्या व मानवीय संसाधनों का विकास — शिक्षा, स्वास्थ्य एवं कौशल।</li>
              <li>सतत् विकास लक्ष्यों में मध्यप्रदेश की प्रगति।</li>
              <li>मध्यप्रदेश में कृषि, उद्योग, एम.एस.एम.ई. एवं अधोसंरचना का विकास।</li>
              <li>आत्मनिर्भर मध्यप्रदेश, एक जिला एक उत्पाद (ODOP)।</li>
              <li>मध्यप्रदेश में बौद्धिक संपदा अधिकारों (IPR) की प्रगति।</li>
              <li>भारतीय अर्थव्यवस्था की नवीन प्रवृत्तियाँ — कृषि, उद्योग एवं सेवा क्षेत्र।</li>
              <li>वित्तीय संस्थाएँ — रिजर्व बैंक, वाणिज्यिक बैंक, सेबी, गैर बैंकिंग वित्तीय संस्थाएँ।</li>
              <li>भारत की विदेशी व्यापार की नीतियाँ — जी-20, सार्क तथा एशियान।</li>
            </ul>

            <h4>7. विज्ञान, पर्यावरण एवं स्वास्थ्य</h4>
            <ul>
              <li>विज्ञान की प्रमुख शाखाओं का प्रारंभिक ज्ञान।</li>
              <li>भारत के प्रमुख वैज्ञानिक संस्थान एवं उनकी उपलब्धियाँ।</li>
              <li>उपग्रह एवं अंतरिक्ष प्रौद्योगिकी, अंतरिक्ष विज्ञान के क्षेत्र में भारत की उपलब्धियाँ।</li>
              <li>मानव शरीर संरचना।</li>
              <li>पोषण, आहार, पोषक तत्व एवं कुपोषण।</li>
              <li>अनुवांशिक रोग, सिकल सेल एनीमिया — कारण, प्रभाव, निदान एवं कार्यक्रम।</li>
              <li>स्वास्थ्य नीति एवं कार्यक्रम, संक्रामक रोग, उनकी रोकथाम एवं स्वास्थ्य सूचक।</li>
              <li>सतत् विकास की अवधारणा एवं एस.डी.जी.।</li>
              <li>पर्यावरण कारक, पारिस्थितिकीय तंत्र एवं जैव-विविधता।</li>
              <li>प्रदूषण, प्राकृतिक आपदाएँ एवं प्रबंधन।</li>
            </ul>

            <h4>8. अंतर्राष्ट्रीय, राष्ट्रीय एवं मध्यप्रदेश की समसामयिक घटनाएँ</h4>
            <ul>
              <li>अंतर्राष्ट्रीय समसामयिक घटनाएँ।</li>
              <li>राष्ट्रीय समसामयिक घटनाएँ।</li>
              <li>मध्यप्रदेश की समसामयिक घटनाएँ।</li>
            </ul>

            <h4>9. सूचना एवं संचार प्रौद्योगिकी</h4>
            <ul>
              <li>कंप्यूटर का आधारभूत ज्ञान।</li>
              <li>इलेक्ट्रॉनिकी, सूचना एवं संचार प्रौद्योगिकी।</li>
              <li>रोबोटिक्स, आर्टिफिशियल इंटेलीजेन्स एवं साइबर सिक्यूरिटी।</li>
              <li>ई-गवर्नेंस।</li>
              <li>इंटरनेट तथा सोशल नेटवर्किंग प्लेटफॉर्म्स।</li>
            </ul>

            <h4>
              10. मध्यप्रदेश की जनजातियाँ — विरासत, लोक संस्कृति एवं लोक साहित्य
            </h4>
            <ul>
              <li>
                मध्यप्रदेश में जनजातियों का भौगोलिक विस्तार, जनजातियों से संबंधित संवैधानिक प्रावधान।
              </li>
              <li>
                मध्यप्रदेश की प्रमुख जनजातियाँ, विशेष पिछड़ी जनजातियाँ एवं घुमन्तू जातियाँ (PVTG), जनजातियों के कल्याण के लिए योजनाएँ।
              </li>
              <li>
                मध्यप्रदेश की जनजातीय संस्कृति — परम्पराएँ, विशिष्ट कलाएँ, त्योहार, उत्सव, भाषा, बोली एवं साहित्य।
              </li>
              <li>
                मध्यप्रदेश की जनजातियों का भारत के स्वतंत्रता आंदोलन में योगदान एवं राज्य के प्रमुख जनजातीय व्यक्तित्व, मध्यप्रदेश में जनजातियों से संबंधित प्रमुख संस्थान, संग्रहालय, प्रकाशन।
              </li>
              <li>मध्यप्रदेश की लोक संस्कृति एवं लोक साहित्य।</li>
            </ul>

            <hr />

            {/* Paper II */}
            <h3 id="paper-ii-gat">द्वितीय प्रश्नपत्र — सामान्य अभिरुचि परीक्षण</h3>
            <ol>
              <li>बोधगम्यता।</li>
              <li>जीवन शैली, प्रतिबल।</li>
              <li>संचार कौशल।</li>
              <li>तार्किक कौशल एवं विश्लेषणात्मक क्षमता।</li>
              <li>निर्णय लेना एवं समस्या समाधान।</li>
              <li>सामान्य मानसिक योग्यता।</li>
              <li>
                आधारभूत संख्यायन (संख्याएँ एवं उनके संबंध, विस्तार क्रम आदि — दसवीं कक्षा का स्तर); आँकड़ों का निर्वचन (चार्ट, ग्राफ, तालिका, आँकड़ों की पर्याप्तता आदि — दसवीं कक्षा का स्तर)।
              </li>
              <li>हिन्दी भाषा में बोधगम्यता कौशल (दसवीं कक्षा का स्तर)।</li>
            </ol>

            <blockquote>
              <p>
                <strong>टिप्पणी:</strong> हिन्दी भाषा बोधगम्यता कौशल से संबंधित प्रश्न दसवीं कक्षा के स्तर के होंगे एवं इनका परीक्षण प्रश्नपत्र में केवल हिन्दी भाषा के उद्धरणों के माध्यम से, अंग्रेजी अनुवाद उपलब्ध कराए बिना किया जाएगा।
              </p>
            </blockquote>

            <hr />

            {/* ═══════════════════════════════════════════════════════════
                 3. MAIN EXAM PLAN
                ═══════════════════════════════════════════════════════════ */}
            <h2 id="mains-pattern">3. मुख्य परीक्षा — परीक्षा योजना</h2>
            <p>
              मुख्य परीक्षा में कुल <strong>06 वर्णनात्मक प्रश्नपत्र</strong> होंगे। <strong>सभी प्रश्नपत्र अनिवार्य हैं।</strong>
            </p>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>प्रश्नपत्र</th>
                    <th>खंड</th>
                    <th>विषय</th>
                    <th>पूर्णांक</th>
                    <th>अवधि</th>
                    <th>माध्यम</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td rowSpan={2}>सामान्य अध्ययन – प्रथम</td>
                    <td>(अ)</td>
                    <td>इतिहास</td>
                    <td>150</td>
                    <td rowSpan={2}>03 घंटे</td>
                    <td rowSpan={2}>हिन्दी अथवा अंग्रेजी</td>
                  </tr>
                  <tr>
                    <td>(ब)</td>
                    <td>भूगोल</td>
                    <td>150</td>
                  </tr>
                  <tr>
                    <td rowSpan={2}>सामान्य अध्ययन – द्वितीय</td>
                    <td>(अ)</td>
                    <td>राजनीति विज्ञान</td>
                    <td>150</td>
                    <td rowSpan={2}>03 घंटे</td>
                    <td rowSpan={2}>हिन्दी अथवा अंग्रेजी</td>
                  </tr>
                  <tr>
                    <td>(ब)</td>
                    <td>समाजशास्त्र</td>
                    <td>150</td>
                  </tr>
                  <tr>
                    <td rowSpan={2}>सामान्य अध्ययन – तृतीय</td>
                    <td>(अ)</td>
                    <td>अर्थशास्त्र</td>
                    <td>150</td>
                    <td rowSpan={2}>03 घंटे</td>
                    <td rowSpan={2}>हिन्दी अथवा अंग्रेजी</td>
                  </tr>
                  <tr>
                    <td>(ब)</td>
                    <td>विज्ञान, तकनीकी एवं जन स्वास्थ्य</td>
                    <td>150</td>
                  </tr>
                  <tr>
                    <td rowSpan={2}>सामान्य अध्ययन – चतुर्थ</td>
                    <td>(अ)</td>
                    <td>दर्शनशास्त्र, मनोविज्ञान, लोक प्रशासन एवं केस स्टडी</td>
                    <td>150</td>
                    <td rowSpan={2}>03 घंटे</td>
                    <td rowSpan={2}>हिन्दी अथवा अंग्रेजी</td>
                  </tr>
                  <tr>
                    <td>(ब)</td>
                    <td>उद्यमिता, प्रबंधन, व्यक्तित्व विकास एवं केस स्टडी</td>
                    <td>150</td>
                  </tr>
                  <tr>
                    <td>पंचम प्रश्नपत्र</td>
                    <td>—</td>
                    <td>सामान्य हिन्दी एवं व्याकरण</td>
                    <td>200</td>
                    <td>02 घंटे</td>
                    <td>हिन्दी</td>
                  </tr>
                  <tr>
                    <td>षष्ठ प्रश्नपत्र</td>
                    <td>—</td>
                    <td>हिन्दी निबंध एवं प्रारूप लेखन</td>
                    <td>100</td>
                    <td>02:30 घंटे</td>
                    <td>हिन्दी</td>
                  </tr>
                  <tr>
                    <td colSpan={3}>
                      <strong>कुल योग</strong>
                    </td>
                    <td>
                      <strong>1500</strong>
                    </td>
                    <td colSpan={2} />
                  </tr>
                </tbody>
              </table>
            </div>

            <ul>
              <li>
                <strong>साक्षात्कार:</strong> 185 अंक
              </li>
              <li>
                <strong>कुल अंक:</strong> 1685 अंक
              </li>
            </ul>

            <h3>अंक विभाजन — सामान्य अध्ययन प्रश्नपत्र I, II एवं III (प्रत्येक खंड अ व ब)</h3>
            <p>
              सामान्य अध्ययन प्रथम, द्वितीय एवं तृतीय प्रश्नपत्र के दोनों खंडों (&apos;अ&apos; तथा &apos;ब&apos;) में अभ्यर्थी <strong>हिन्दी अथवा अंग्रेजी</strong> भाषा में उत्तर लिख सकेंगे। प्रत्येक खंड का स्वरूप:
            </p>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>प्रश्नों का स्वरूप</th>
                    <th>प्रश्नों की संख्या</th>
                    <th>अंक (प्रति प्रश्न)</th>
                    <th>अधिकतम शब्द (प्रति प्रश्न)</th>
                    <th>पूर्णांक</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>अति लघुत्तरीय</td>
                    <td>15</td>
                    <td>02</td>
                    <td>20</td>
                    <td>30</td>
                  </tr>
                  <tr>
                    <td>लघुत्तरीय</td>
                    <td>10</td>
                    <td>07</td>
                    <td>60</td>
                    <td>70</td>
                  </tr>
                  <tr>
                    <td>दीर्घ उत्तरीय</td>
                    <td>05</td>
                    <td>10</td>
                    <td>200</td>
                    <td>50</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>योग</strong>
                    </td>
                    <td>
                      <strong>30 प्रश्न</strong>
                    </td>
                    <td />
                    <td />
                    <td>
                      <strong>150 अंक</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>अंक विभाजन — सामान्य अध्ययन चतुर्थ प्रश्नपत्र (प्रत्येक खंड अ व ब)</h3>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>प्रश्नों का स्वरूप</th>
                    <th>प्रश्नों की संख्या</th>
                    <th>अंक (प्रति प्रश्न)</th>
                    <th>अधिकतम शब्द (प्रति प्रश्न)</th>
                    <th>पूर्णांक</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>अति लघुत्तरीय</td>
                    <td>16</td>
                    <td>02</td>
                    <td>20</td>
                    <td>32</td>
                  </tr>
                  <tr>
                    <td>लघुत्तरीय</td>
                    <td>08</td>
                    <td>07</td>
                    <td>60</td>
                    <td>56</td>
                  </tr>
                  <tr>
                    <td>दीर्घ उत्तरीय</td>
                    <td>04</td>
                    <td>11</td>
                    <td>200</td>
                    <td>44</td>
                  </tr>
                  <tr>
                    <td>केस स्टडी</td>
                    <td>01</td>
                    <td>18</td>
                    <td>यथा निर्देशित</td>
                    <td>18</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>योग</strong>
                    </td>
                    <td>
                      <strong>29 प्रश्न</strong>
                    </td>
                    <td />
                    <td />
                    <td>
                      <strong>150 अंक</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>पंचम एवं षष्ठ प्रश्नपत्र संबंधी निर्देश</h3>
            <ul>
              <li>
                <strong>पंचम प्रश्नपत्र (सामान्य हिन्दी एवं व्याकरण):</strong> केवल हिन्दी माध्यम, 200 अंक, 02 घंटे।
              </li>
              <li>
                <strong>षष्ठ प्रश्नपत्र (हिन्दी निबंध एवं प्रारूप लेखन):</strong> केवल हिन्दी माध्यम, 100 अंक, 02:30 घंटे।
              </li>
            </ul>

            <h4>षष्ठ प्रश्नपत्र — प्रश्नों का विवरण</h4>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>क्र.</th>
                    <th>प्रश्न</th>
                    <th>प्रश्नों की संख्या</th>
                    <th>अधिकतम शब्द</th>
                    <th>पूर्णांक</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>01</td>
                    <td>प्रथम निबंध</td>
                    <td>01</td>
                    <td>1000</td>
                    <td>50</td>
                  </tr>
                  <tr>
                    <td>02</td>
                    <td>द्वितीय निबंध</td>
                    <td>01</td>
                    <td>500</td>
                    <td>20</td>
                  </tr>
                  <tr>
                    <td>03</td>
                    <td>प्रारूप लेखन</td>
                    <td>01</td>
                    <td>500</td>
                    <td>15</td>
                  </tr>
                  <tr>
                    <td>04</td>
                    <td>प्रतिवेदन</td>
                    <td>01</td>
                    <td>250</td>
                    <td>15</td>
                  </tr>
                  <tr>
                    <td />
                    <td>
                      <strong>योग</strong>
                    </td>
                    <td />
                    <td />
                    <td>
                      <strong>100</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>मुख्य परीक्षा अर्हता अंक</h3>
            <p>
              मुख्य परीक्षा के <strong>प्रत्येक प्रश्नपत्र</strong> में (खंड &apos;अ&apos; तथा &apos;ब&apos; दोनों को मिलाकर):
            </p>
            <ul>
              <li>
                <strong>अनारक्षित (अनारक्षित महिला सहित):</strong> न्यूनतम <strong>40%</strong>
              </li>
              <li>
                <strong>अनुसूचित जाति / जनजाति / OBC / EWS / दिव्यांगजन:</strong> न्यूनतम <strong>30%</strong>
              </li>
            </ul>
            <p>
              साक्षात्कार हेतु विज्ञापित पदों के श्रेणीवार <strong>03 गुना</strong> तथा समान अंक प्राप्त अभ्यर्थियों को शामिल किया जाएगा।
            </p>

            <hr />

            {/* ═══════════════════════════════════════════════════════════
                 4. MAIN EXAM DETAILED SYLLABUS
                ═══════════════════════════════════════════════════════════ */}
            <h2 id="mains-syllabus">4. मुख्य परीक्षा — विस्तृत पाठ्यक्रम</h2>

            {/* ─── Paper I, Part (A) ────────────────────────────────── */}
            <h3 id="mains-paper-i-a">प्रथम प्रश्नपत्र, खंड (अ) — इतिहास</h3>

            <h4>इकाई-1</h4>
            <ul>
              <li>
                भारतीय इतिहास — हड़प्पा सभ्यता से 10वीं शताब्दी तक भारत का राजनैतिक, आर्थिक, सामाजिक एवं सांस्कृतिक इतिहास।
              </li>
              <li>
                11वीं से 18वीं शताब्दी तक भारत का राजनैतिक, आर्थिक, सामाजिक एवं सांस्कृतिक इतिहास।
              </li>
              <li>
                सल्तनत एवं मुगल शासक और उनका प्रशासन एवं मध्यकालीन संस्कृति का अभ्युदय।
              </li>
            </ul>

            <h4>इकाई-2</h4>
            <ul>
              <li>
                प्रागैतिहासिक एवं आद्य-ऐतिहासिक मध्यप्रदेश। मध्यप्रदेश के प्रमुख राजवंश — गर्दभिल्ल वंश, नागवंश, औलिंकर, परिव्राजक राजवंश, उच्च कल्प वंश, गुर्जर-प्रतिहार, कल्चुरी, चंदेल, परमार, तोमर, गोंडवंश, कच्छपघात वंश।
              </li>
            </ul>

            <h4>इकाई-3</h4>
            <ul>
              <li>ब्रिटिश शासन का भारतीय अर्थव्यवस्था एवं समाज पर प्रभाव।</li>
              <li>
                ब्रिटिश उपनिवेश के प्रति भारतीयों की प्रतिक्रिया — कृषक एवं जनजातियों का विद्रोह, प्रथम स्वतंत्रता आंदोलन/संग्राम। भारतीय पुनर्जागरण — राष्ट्रीय स्वतंत्रता आंदोलन एवं इसके नेतृत्वकर्ता।
              </li>
              <li>मध्यप्रदेश में स्वतंत्रता आंदोलन।</li>
            </ul>

            <h4>इकाई-4</h4>
            <ul>
              <li>
                गणतंत्र के रूप में भारत का उदय, राज्यों का पुनर्गठन, मध्यप्रदेश राज्य के रूप में गठन, स्वतंत्रता प्राप्ति के पश्चात् की प्रमुख घटनाएँ।
              </li>
              <li>
                भारतीय सांस्कृतिक विरासत (मध्यप्रदेश के विशेष संदर्भ में) — प्राचीन काल से आधुनिक काल तक विभिन्न कला प्रारूपों, साहित्य, पर्व (उत्सव) एवं वास्तुकला के प्रमुख पक्ष।
              </li>
              <li>म.प्र. में विश्व धरोहर स्थल एवं पर्यटन।</li>
            </ul>

            <h4>इकाई-5</h4>
            <ul>
              <li>
                मध्यप्रदेश की प्रमुख रियासतें — गोंडवाना, बुंदेली, बघेली, होल्कर, सिंधिया एवं भोपाल रियासत (स्वतंत्रता प्राप्ति तक)।
              </li>
              <li>
                मध्यप्रदेश के जनजातीय नायकों का संघर्ष एवं इतिहास में योगदान — राजा शंकरशाह, रघुनाथ शाह, रानी दुर्गावती, भीमाजी नायक, खाज्यानायक, टंट्या भील, गंजनसिंह कोरकू, बादल भोई, पेमा फाल्या।
              </li>
            </ul>

            <hr />

            {/* ─── Paper I, Part (B) ────────────────────────────────── */}
            <h3 id="mains-paper-i-b">प्रथम प्रश्नपत्र, खंड (ब) — भूगोल</h3>

            <h4>इकाई-1 भारत का भौतिक स्वरूप एवं जलवायु</h4>
            <ul>
              <li>प्राचीन भारत में भौगोलिक ज्ञान।</li>
              <li>
                भारत के प्रमुख भू-आकृतिक (भौतिक) विभाग — हिमालय पर्वत, उत्तर भारत का विशाल मैदान, प्रायद्वीपीय पठार।
              </li>
              <li>प्रमुख पहाड़ियाँ, पठार, नदियाँ और झीलें।</li>
              <li>भारत में मिट्टियाँ — प्रकार एवं वितरण।</li>
              <li>
                जलवायु — ऋतुएँ, तापमान, वर्षा, मानसून की उत्पत्ति, ऊपरी वायु परिसंचरण — जेट स्ट्रीम।
              </li>
              <li>
                जलवायु घटनाएँ — अल-नीनो, ला-नीना, दक्षिणी दोलन, पश्चिमी विक्षोभ, हिंद महासागर द्विध्रुव, जलवायु परिवर्तन के परिणाम।
              </li>
            </ul>

            <h4>इकाई-2 भारत — कृषि एवं जल संसाधन</h4>
            <ul>
              <li>कृषि — प्रमुख फसलें और श्रीअन्न (मोटे अनाज), उनका उत्पादन और वितरण।</li>
              <li>
                सिंचाई — सिंचाई तकनीकों के प्रकार, सिंचाई के स्रोत और बहुउद्देशीय परियोजनाएँ।
              </li>
              <li>
                खाद्य सुरक्षा, हरित क्रांति, द्वितीय हरित क्रांति और सतत् कृषि के लिए रणनीतियाँ।
              </li>
              <li>
                जल संसाधनों का संरक्षण और संवर्धन, वर्षा जल संचयन, जल संरक्षण के तरीके, नदियों को आपस में जोड़ना, राष्ट्रीय जल नीति।
              </li>
            </ul>

            <h4>इकाई-3 भारत — प्राकृतिक संसाधन एवं उद्योग</h4>
            <ul>
              <li>वन संसाधन, इनके प्रकार और वितरण।</li>
              <li>प्रमुख खनिज और ऊर्जा संसाधन।</li>
              <li>ऊर्जा संकट और ऊर्जा के गैर-पारंपरिक स्रोत।</li>
              <li>
                प्रमुख उद्योग — लोहा और इस्पात, सीमेंट, कागज, शक्कर, सूती वस्त्र उद्योग।
              </li>
              <li>प्रमुख खाद्य प्रसंस्करण उद्योग।</li>
            </ul>

            <h4>इकाई-4 आपदाएँ और तकनीकें</h4>
            <ul>
              <li>
                भारत में प्राकृतिक खतरे और आपदाएँ — भूकंप, सुनामी, सूखा, बाढ़, ओलावृष्टि, कोहरा, बादल फटना, तड़ित झंझा, भारत में उष्णकटिबंधीय चक्रवात।
              </li>
              <li>
                पर्यावरण प्रदूषण — वायु, जल, मिट्टी या भूमि प्रदूषण एवं उनका रोकथाम, नियंत्रण और प्रबंधन, प्रदूषण को कम करने के उपाय।
              </li>
              <li>
                भारत में जनसंख्या वृद्धि, संसाधनों पर जनसंख्या का दबाव, ग्रामीण-शहरी प्रवास।
              </li>
              <li>
                भूगोल में उन्नत तकनीकें — सुदूर संवेदन, भौगोलिक सूचना प्रणाली (GIS), भौगोलिक स्थिति निर्धारण प्रणाली (GPS) तथा इनके अनुप्रयोग; उपग्रहों के प्रकार।
              </li>
            </ul>

            <h4>इकाई-5 मध्यप्रदेश का भूगोल</h4>
            <ul>
              <li>
                प्रमुख भू-आकृतिक (भौतिक) विभाग — मालवा का पठार, मध्य भारत का पठार, बुन्देलखण्ड पठार, विंध्याचल श्रेणी, बघेलखंड पठार, नर्मदा-सोन घाटी, Satpura Range.
              </li>
              <li>प्रमुख नदियाँ और उनकी सहायक नदियाँ।</li>
              <li>जलवायु — ऋतुएँ, तापमान, वर्षा।</li>
              <li>
                मध्यप्रदेश की मिट्टियाँ — प्रकार एवं वितरण, मृदा अपरदन एवं मृदा संरक्षण।
              </li>
              <li>प्राकृतिक वनस्पति — वनों के प्रकार और वितरण, प्रमुख वनोपज।</li>
              <li>प्रमुख फसलें, सिंचाई एवं सिंचाई परियोजनाएँ।</li>
              <li>प्रमुख खनिज और ऊर्जा संसाधन, ऊर्जा के गैर-पारंपरिक स्रोत।</li>
              <li>प्रमुख उद्योग, लघु एवं कुटीर उद्योग।</li>
              <li>जनसंख्या वृद्धि, वितरण और घनत्व, नगरीकरण।</li>
            </ul>

            <hr />

            {/* ─── Paper II, Part (A) ───────────────────────────────── */}
            <h3 id="mains-paper-ii-a">
              द्वितीय प्रश्नपत्र, खंड (अ) — संविधान, शासन व्यवस्था, राजनैतिक एवं प्रशासनिक संरचना
            </h3>

            <h4>इकाई-1</h4>
            <ul>
              <li>
                भारतीय संविधान — निर्माण, विशेषताएँ, मूल ढाँचा एवं प्रमुख संशोधन।
              </li>
              <li>
                वैचारिक तत्व — उद्देशिका, मूल अधिकार, मूल कर्तव्य एवं राज्य के नीति-निदेशक तत्व।
              </li>
              <li>
                संघवाद — केन्द्र-राज्य संबंध, उच्चतम न्यायालय, उच्च न्यायालय, न्यायिक पुनरावलोकन, न्यायिक सक्रियता, लोक अदालत एवं जनहित याचिका।
              </li>
            </ul>

            <h4>इकाई-2</h4>
            <ul>
              <li>
                भारत निर्वाचन आयोग, नियंत्रक एवं महालेखा परीक्षक, संघ लोक सेवा आयोग, मध्यप्रदेश लोक सेवा आयोग एवं नीति आयोग।
              </li>
              <li>
                भारतीय राजनीति में जाति, धर्म, वर्ग, नृजातीयता, भाषा एवं लिंग की भूमिका, राजनीतिक दल एवं मतदान व्यवहार, Civil Society एवं जन आंदोलन, राष्ट्रीय अखंडता तथा सुरक्षा से जुड़े मुद्दे।
              </li>
            </ul>

            <h4>इकाई-3</h4>
            <ul>
              <li>
                लोकतंत्र की विशेषताएँ — राजनीतिक प्रतिनिधित्व, निर्णय प्रक्रिया में नागरिकों की भागीदारी।
              </li>
              <li>
                समुदाय आधारित संगठन (CBO), गैर सरकारी संगठन (NGO) एवं स्व-सहायता समूह (SHG)।
              </li>
              <li>मीडिया की भूमिका एवं समस्याएँ (इलेक्ट्रॉनिक, प्रिन्ट एवं सोशल मीडिया)।</li>
              <li>
                भारतीय राजनीतिक विचारक — कौटिल्य, देवी अहिल्याबाई होल्कर, महात्मा गाँधी, जवाहरलाल नेहरु, सरदार वल्लभ भाई पटेल, राममनोहर लोहिया, डॉ. भीमराव आम्बेडकर, पंडित दीनदयाल उपाध्याय, जयप्रकाश नारायण।
              </li>
            </ul>

            <h4>इकाई-4</h4>
            <ul>
              <li>
                राज्यों का पुनर्गठन 1956 तथा मध्यप्रदेश का निर्माण, मध्यप्रदेश का विभाजन (2000)।
              </li>
              <li>
                राज्यपाल — नियुक्ति, शक्ति, स्थिति; मुख्यमंत्री एवं मंत्रिपरिषद — संगठन, कार्य एवं भूमिका।
              </li>
              <li>
                मध्यप्रदेश की विधानसभा — संगठन एवं शक्तियाँ, अध्यक्ष की भूमिका, विपक्ष की भूमिका।
              </li>
              <li>
                मध्यप्रदेश उच्च न्यायालय — संगठन, क्षेत्राधिकार एवं भूमिका।
              </li>
              <li>
                जवाबदेही एवं अधिकार — प्रतिस्पर्धा आयोग, अनुसूचित जाति आयोग, अनुसूचित जनजाति आयोग, पिछड़ा वर्ग आयोग, केन्द्रीय सतर्कता आयोग, मानव अधिकार आयोग, सूचना आयोग, उपभोक्ता फोरम, बाल आयोग, महिला आयोग।
              </li>
            </ul>

            <h4>इकाई-5</h4>
            <ul>
              <li>
                मध्यप्रदेश का प्रशासन — सचिवालय, मुख्य सचिव, सचिव तथा आयुक्त, मध्यप्रदेश में जिला प्रशासन, जिलाधीश की भूमिका।
              </li>
              <li>
                मध्यप्रदेश में ग्रामीण स्थानीय स्वशासन — पंचायतीराज संगठन एवं शक्तियाँ; शहरी स्थानीय स्वशासन — संगठन एवं शक्तियाँ; स्थानीय स्वशासन में वित्त, नौकरशाही एवं स्वायत्तता का महत्व।
              </li>
              <li>
                मध्यप्रदेश का राजनीतिक परिदृश्य — जनजातीय, पिछड़े एवं वंचित वर्ग का उत्थान एवं नक्सली समस्या से जुड़े मुद्दे।
              </li>
              <li>मध्यप्रदेश की राजनीति में महिलाओं का योगदान।</li>
              <li>मध्यप्रदेश की राजनीति में समसामयिक मुद्दे।</li>
            </ul>

            <hr />

            {/* ─── Paper II, Part (B) ───────────────────────────────── */}
            <h3 id="mains-paper-ii-b">द्वितीय प्रश्नपत्र, खंड (ब) — समाजशास्त्र</h3>

            <h4>इकाई-1 समाजशास्त्र की आधारभूत अवधारणा</h4>
            <ul>
              <li>
                समाज की भारतीय संकल्पना — कुटुम्ब, परिवार, नातेदारी, वंश, गोत्र परंपरा।
              </li>
              <li>समुदाय, संस्था, संघ, संस्कृति, मानदंड और मूल्य।</li>
              <li>
                सामाजिक समरसता के तत्व, सभ्यता एवं संस्कृति की अवधारणा, भारतीय संस्कृति की विशेषताएँ।
              </li>
              <li>
                सामाजिक संस्थाएँ — परिवार, शिक्षा, धर्म, वर्ण, ऋण, यज्ञ, संस्कार।
              </li>
              <li>
                अनुष्ठान — विभिन्न संदर्भ, जाति व्यवस्था, आश्रम, पुरुषार्थ, समाज और विवाह पर धर्म एवं संप्रदायों का प्रभाव।
              </li>
            </ul>

            <h4>इकाई-2 भारतीय समाज में विविधता और चुनौतियाँ</h4>
            <ul>
              <li>भारतीय समाज की संकल्पना — भारत के लोग, विविधता में एकता।</li>
              <li> cultural diversity — क्षेत्रीय, भाषायी, धार्मिक और जनजातीय।</li>
              <li>
                अपराध का बदलता परिदृश्य — नशीली दवाओं की लत, आत्महत्या, साइबर अपराध, महिलाओं के प्रति अपराध एवं घरेलू हिंसा।
              </li>
              <li>वर्तमान बहस — भारत में परंपरा और आधुनिकता।</li>
              <li>राष्ट्र निर्माण की समस्याएँ — धर्मनिरपेक्षता, बहुलवाद और राष्ट्र निर्माण।</li>
            </ul>

            <h4>इकाई-3 ग्रामीण एवं नगरीय समाजशास्त्र</h4>
            <ul>
              <li>
                ग्रामीण समाज के अध्ययन के उपागम — ग्रामीण-शहरी अंतर, ग्रामीणवाद और नगरवाद।
              </li>
              <li>
                किसान अध्ययन, 73वें संशोधन से पहले और बाद में पंचायती राज व्यवस्था, ग्रामीण नेतृत्व, गुटबाजी, लोक सशक्तीकरण।
              </li>
              <li>
                ग्रामीण विकास के सामाजिक मुद्दे और रणनीतियाँ — बंधुआ और प्रवासी मजदूर, ग्रामीण समाज में बदलाव के रुझान।
              </li>
              <li>
                नगरीय समुदाय की विशेषताएँ, नगरीय समुदाय में परिवर्तन, नगरीकरण के कारण एवं प्रभाव।
              </li>
              <li>
                नगर नियोजन की अवधारणा, नगर नियोजन को प्रभावित करने वाले कारक, भारत में नगरीय प्रबंध की समस्याएँ।
              </li>
            </ul>

            <h4>इकाई-4 औद्योगीकरण, वैश्वीकरण, सामाजिक विकास और जनसंख्या</h4>
            <ul>
              <li>
                भारत में औद्योगीकरण और सामाजिक परिवर्तन — परिवार, शिक्षा, स्तरीकरण पर प्रभाव; औद्योगिक समाज में वर्ग और वर्ग संघर्ष।
              </li>
              <li>
                वैश्वीकरण की चुनौतियाँ, समाजशास्त्र का भारतीयकरण, शिक्षा का निजीकरण।
              </li>
              <li>
                सामाजिक संरचना और विकास, सुविधाप्रदाता, अवरोधक, विकास और सामाजिक-आर्थिक असमानताएँ।
              </li>
              <li>
                संस्कृति और विकास — सहायक/बाधक के रूप में संस्कृति, उत्तर-आधुनिकीकरण, पश्चिमीकरण।
              </li>
              <li>
                भारत में जनसंख्या वृद्धि और वितरण — 1901 से वृद्धि, कारण और प्रभाव।
              </li>
              <li>
                अवधारणाएँ — प्रजनन क्षमता, मृत्यु दर, रुग्णता, प्रवास, आयु और लिंग संरचना।
              </li>
            </ul>

            <h4>इकाई-5 मानव संसाधन विकास और सामाजिक कल्याण की योजनाएँ</h4>
            <ul>
              <li>
                राष्ट्रीय शिक्षा नीति 2020 — विजन, सिद्धांत, स्कूली शिक्षा, उच्च शिक्षा, व्यावसायिक शिक्षा, ऑनलाइन और डिजिटल शिक्षा, वयस्क शिक्षा और जीवन-पर्यन्त सीखना।
              </li>
              <li>
                सामाजिक वर्गों और उनके कल्याण कार्यक्रमों से संबंधित मुद्दे — वरिष्ठ नागरिक, बच्चे, महिलाएँ, विशेषाधिकार प्राप्त वर्ग और विकासात्मक परियोजनाओं से उत्पन्न विस्थापित समूह, बालिकाओं की शिक्षा से जुड़े मुद्दे।
              </li>
              <li>
                सामुदायिक विकास कार्यक्रम, विस्तार शिक्षा, पंचायती राज, सामुदायिक विकास में गैर सरकारी संगठनों (NGO) की भूमिका।
              </li>
              <li>
                मध्यप्रदेश में जनजातियों की स्थिति एवं उनकी सामाजिक संरचना, रीति-रिवाज, विश्वास, विवाह, नातेदारी, धार्मिक विश्वास, परंपराएँ, त्योहार एवं उत्सव।
              </li>
              <li>मध्यप्रदेश की लोक संस्कृति एवं लोक साहित्य।</li>
            </ul>

            <hr />

            {/* ─── Paper III, Part (A) ──────────────────────────────── */}
            <h3 id="mains-paper-iii-a">तृतीय प्रश्नपत्र, खंड (अ) — अर्थशास्त्र</h3>

            <h4>इकाई-1 भारतीय अर्थव्यवस्था के मौलिक पहलू</h4>
            <ul>
              <li>भारतीय अर्थव्यवस्था की प्रमुख विशेषताएँ।</li>
              <li>विकसित भारत @2047।</li>
              <li>कृषि, उद्योग और सेवा क्षेत्र का क्षेत्रीय योगदान।</li>
              <li>राष्ट्रीय आय की विभिन्न अवधारणाएँ।</li>
              <li>प्रमुख फसलें और फसल पैटर्न।</li>
              <li>चुनौतियाँ — घटती उत्पादकता, किसान संकट और मौसम पर निर्भरता।</li>
              <li>सरकारी पहल — पीएम-किसान, एनएमएसए (NMSA) और विभिन्न योजनाएँ।</li>
              <li>कृषि मूल्य नीति, विपणन और वित्त।</li>
              <li>मूल्य संवर्धन के लिए कृषि स्टार्ट-अप और कृषि-प्रसंस्करण।</li>
              <li>भारत में औद्योगिक नीतियां और औद्योगिक विकास।</li>
              <li>विनिर्माण और बुनियादी ढांचा — मेक इन इंडिया और बुनियादी ढांचा परियोजनाएं।</li>
              <li>आतिथ्य और पर्यटन — विदेशी मुद्रा आय में योगदान।</li>
              <li>भारत में वस्तुओं और सेवाओं का मानकीकरण।</li>
            </ul>

            <h4>इकाई-2 कराधान एवं नीति परिदृश्य</h4>
            <ul>
              <li>राजकोषीय नीति — सार्वजनिक व्यय, राजस्व, कराधान और घाटा प्रबंधन।</li>
              <li>भारत में मौद्रिक नीति और वित्तीय समावेशन।</li>
              <li>अनौपचारिक अर्थव्यवस्था पर नकद लेनदेन का प्रभाव।</li>
              <li>खाद्य सुरक्षा और सार्वजनिक वितरण प्रणाली।</li>
              <li>गरीबी, बेरोजगारी और क्षेत्रीय असंतुलन।</li>
              <li>भारत का विदेश व्यापार — मूल्य, संरचना और दिशा।</li>
              <li>निर्यात प्रोत्साहन, आयात प्रतिस्थापन और विदेशी पूंजी।</li>
              <li>अंतर्राष्ट्रीय वित्तीय संस्थानों की भूमिका — आईएमएफ, विश्व बैंक, एडीबी और डब्ल्यूटीओ।</li>
            </ul>

            <h4>इकाई-3 मध्यप्रदेश की अर्थव्यवस्था का अवलोकन</h4>
            <ul>
              <li>
                राज्य घरेलू उत्पाद और प्रति व्यक्ति आय में वृद्धि; आत्मनिर्भर मध्यप्रदेश (ANMP); एक जिला एक उत्पाद (ODOP)।
              </li>
              <li>प्रमुख फसलें, फसल पैटर्न और जोत।</li>
              <li>खाद्य सुरक्षा, वितरण प्रणाली और भंडारण।</li>
              <li>उद्यानिकी, पशुधन, डेयरी और मत्स्य पालन।</li>
              <li>औद्योगिक क्षेत्र की स्थिति, बुनियादी ढांचे का विकास।</li>
              <li>एमएसएमई और पारंपरिक उद्योगों का विकास और सहायता।</li>
              <li>
                मध्यप्रदेश में ग्रामीण और शहरी विकास; जनजातीय अर्थव्यवस्था — खेती के तरीके, प्रमुख वनोपज, हस्तशिल्प और हाट बाजार।
              </li>
              <li>पर्यटन, व्यापार और निवेश प्रोत्साहन।</li>
            </ul>

            <h4>इकाई-4 मध्यप्रदेश में सामाजिक एवं आर्थिक विकास</h4>
            <ul>
              <li>स्वास्थ्य बुनियादी ढांचा, शिक्षा और कौशल विकास।</li>
              <li>
                प्राकृतिक संसाधन प्रबंधन के लिए नीतियां — वन, जल और खनिज।
              </li>
              <li>वित्तीय और सामाजिक समावेशन और कल्याणकारी योजनाएं।</li>
              <li>मध्यप्रदेश की जनसांख्यिकी का प्रभाव।</li>
              <li>मानव संसाधनों की उत्पादकता और रोजगार।</li>
              <li>मध्यप्रदेश में बौद्धिक संपदा अधिकारों (IPR) की प्रगति।</li>
              <li>राज्य का राजस्व, व्यय, ऋण और वित्तीय अनुशासन।</li>
            </ul>

            <h4>इकाई-5 सांख्यिकी, समंक विश्लेषण और प्रायिकता</h4>
            <ul>
              <li>आँकड़ों के संग्रह की तकनीकें।</li>
              <li>माध्य, माध्यिका और बहुलक — गणना और व्याख्या।</li>
              <li>डेटा विश्लेषण के प्रकार — वर्णनात्मक बनाम आनुमानिक।</li>
              <li>प्रतिदर्शन तकनीकें।</li>
              <li>डेटा प्रस्तुतिकरण की तकनीकें — तालिकाएँ, चार्ट, ग्राफ़।</li>
              <li>प्रायिकता की बुनियादी अवधारणाएँ।</li>
            </ul>

            <hr />

            {/* ─── Paper III, Part (B) ──────────────────────────────── */}
            <h3 id="mains-paper-iii-b">
              तृतीय प्रश्नपत्र, खंड (ब) — विज्ञान, तकनीकी एवं जन स्वास्थ्य
            </h3>

            <h4>इकाई-1 सामान्य विज्ञान</h4>
            <ul>
              <li>विज्ञान के सरल अनुप्रयोग।</li>
              <li>सूक्ष्मजीव — संरचना और प्रकार, तथा जैविक खेती।</li>
              <li>
                कोशिका — संरचना, प्रकार, विभाजन और कार्य; जंतुओं और पौधों का वर्गीकरण।
              </li>
              <li>
                पौधों, जंतुओं और मनुष्यों में पोषण; संतुलित आहार, विटामिन, कमी से होने वाले रोग, हार्मोन; मानव शरीर के अंग — संरचना और कार्यप्रणाली।
              </li>
              <li>
                जैव प्रौद्योगिकी — परिभाषा और स्वास्थ्य एवं चिकित्सा, कृषि, उद्यानिकी, पशुपालन, उद्योग और पर्यावरण जैसे क्षेत्रों में इसके उपयोग।
              </li>
              <li>नृविज्ञान का अनुप्रयोग।</li>
              <li>
                आर्यभट्ट, वराहमिहिर, ब्रह्मगुप्त और भास्कर प्रथम एवं द्वितीय का खगोल विज्ञान में योगदान; प्राचीन और आधुनिक वेधशालाओं की प्रारंभिक जानकारी।
              </li>
              <li>पेटेंट और बौद्धिक संपदा अधिकार (TRIPS, TRIMS)।</li>
            </ul>

            <h4>इकाई-2 कंप्यूटर विज्ञान एवं गणितीय विज्ञान</h4>
            <p>
              <strong>कंप्यूटर विज्ञान</strong>
            </p>
            <ul>
              <li>कंप्यूटर के प्रकार, विशेषताएं और पीढ़ी।</li>
              <li>
                मेमोरी, इनपुट और आउटपुट डिवाइस, स्टोरेज डिवाइस, सॉफ्टवेयर और हार्डवेयर, ऑपरेटिंग सिस्टम, विंडोज, माइक्रोसॉफ्ट ऑफिस का उपयोग।
              </li>
              <li>
                कंप्यूटर भाषाओं का बुनियादी ज्ञान (C, C++, Java), अनुवादक, दुभाषिए और असेंबलर।
              </li>
              <li>इंटरनेट और ई-मेल।</li>
              <li>सोशल मीडिया।</li>
              <li>ई-गवर्नेंस।</li>
              <li>
                आर्टिफिशियल इंटेलिजेंस (AI), क्लाउड कंप्यूटिंग, विभिन्न उपयोगी पोर्टल, वेबसाइट और वेबपेज का बुनियादी ज्ञान।
              </li>
            </ul>
            <p>
              <strong>गणितीय विज्ञान</strong>
            </p>
            <ul>
              <li>
                संख्याएं और उनके प्रकार, इकाई मापन की विधियां, समीकरण और गुणनखंड, लाभ-हानि, प्रतिशत, साधारण और चक्रवृद्धि ब्याज, अनुपात-समानुपात।
              </li>
              <li>ज्यामितीय आकृतियों का क्षेत्रफल, आयतन और पृष्ठीय क्षेत्रफल।</li>
            </ul>

            <h4>इकाई-3 आयुष एवं आयुर्वेद</h4>
            <ul>
              <li>
                आयुष — आयुर्वेद, योग और प्राकृतिक चिकित्सा, यूनानी, सिद्ध, सोवा-रिग्पा के बुनियादी सिद्धांत, और होम्योपैथिक उपचार के बुनियादी सिद्धांत।
              </li>
              <li>एक राष्ट्र एक स्वास्थ्य प्रणाली / नीति-2030।</li>
              <li>
                आयुर्वेद — त्रिदोष, पंचमहाभूत (आकाश, वायु, अग्नि, जल, पृथ्वी), दिनचर्या, ऋतुचर्या, पंचकर्म का बुनियादी ज्ञान; जैविक घड़ी।
              </li>
              <li>
                केंद्र, राज्य, जिला और ग्राम स्तर पर आयुष सहित स्वास्थ्य प्रबंधन; राष्ट्रीय स्वास्थ्य नीति (NHP) और राष्ट्रीय स्वास्थ्य नीति में आयुर्वेद का दायरा।
              </li>
              <li>
                योग — पंचकोश सिद्धांतों का प्रारंभिक ज्ञान, अष्टांग योग, षटकर्म, मुद्रा। प्राकृतिक चिकित्सा — मिट्टी के उपचार, सूर्य स्नान, जल चिकित्सा और इसके प्रकारों का चिकित्सीय प्रभाव।
              </li>
              <li>
                षोडश संस्कार — नामकरण, निष्क्रमण, कर्णवेध आदि का सामान्य ज्ञान और इसका वैज्ञानिक महत्व।
              </li>
            </ul>

            <h4>इकाई-4 लोक स्वास्थ्य कार्यक्रम</h4>
            <ul>
              <li>
                राष्ट्रीय स्वास्थ्य कार्यक्रम — स्वास्थ्य स्वच्छता और रोग, कुष्ठ रोग (NLEP), एड्स (NACP), अंधापन (NPCB), पोलियो, राष्ट्रीय टीबी उन्मूलन कार्यक्रम, वेक्टर जनित रोग नियंत्रण कार्यक्रम, प्रजनन और बाल स्वास्थ्य (RCH) कार्यक्रम, एकीकृत बाल विकास योजना (ICDS), सार्वभौमिक और राष्ट्रीय टीकाकरण कार्यक्रम, राष्ट्रीय आयुष मिशन (NAM), राष्ट्रीय परिवार स्वास्थ्य सर्वेक्षण (NFHS)।
              </li>
              <li>
                स्वच्छ भारत मिशन, आयुष्मान भारत योजना, राष्ट्रीय स्वास्थ्य मिशन (NRHM and NUHM), मध्यप्रदेश में मातृ मृत्यु दर।
              </li>
              <li>
                विभिन्न बायोमार्कर जैसे हेमेटोलॉजी, बायोकैमिस्ट्री, सेरोलॉजी की सामान्य श्रेणी।
              </li>
              <li>
                प्राथमिक स्वास्थ्य देखभाल — सिद्धांत और तत्व, स्वास्थ्य देखभाल के स्तर, गांव और उप-केंद्र पर संरचना, प्राथमिक स्वास्थ्य केंद्र (PHC), सामुदायिक स्वास्थ्य केंद्र (CHC) और ग्रामीण अस्पतालों के स्तर।
              </li>
            </ul>

            <h4>इकाई-5 पर्यावरण</h4>
            <ul>
              <li>
                भारतीय परंपरा और संस्कृति में पर्यावरण की अवधारणा; जनपदोद्ध्वंस — वायु, जल, भूमि, समय का विकृति।
              </li>
              <li>
                पर्यावरण पर मानवीय गतिविधियों का प्रभाव; पर्यावरण से संबंधित नैतिकता और मूल्य; जैव विविधता (विशेष रूप से मध्यप्रदेश के संदर्भ में); पर्यावरण — प्रदूषण, जलवायु परिवर्तन, लुप्तप्राय और विलुप्त प्रजातियां।
              </li>
              <li>
                पर्यावरण से संबंधित समस्याएं और चुनौतियां, पर्यावरण क्षरण के कारण और प्रभाव।
              </li>
              <li>
                पर्यावरण शिक्षा — जन जागरूकता कार्यक्रम, पर्यावरण शिक्षा और स्वास्थ्य एवं सुरक्षा के साथ इसका संबंध।
              </li>
              <li>
                पर्यावरण-अनुकूल तकनीक, पर्यावरण संरक्षण के लिए संवैधानिक प्रावधान, पर्यावरण संरक्षण नीतियां और नियामक ढांचा।
              </li>
              <li>
                पर्यावरण संरक्षण में मध्यप्रदेश की जनजातियों (बैगा, सहारिया, भारिया, भील, गोंड, आदि) की भूमिका।
              </li>
              <li>
                ठोस अपशिष्ट प्रबंधन — शहरी और औद्योगिक कचरे के कारण, प्रभाव और नियंत्रण उपाय।
              </li>
              <li>
                स्वच्छता सर्वेक्षण अभियान — उद्देश्य, विभिन्न चरण, उपलब्धियां और भविष्य।
              </li>
              <li>जल सुरक्षा।</li>
              <li>जल संरक्षण के क्षेत्र में विभिन्न प्रयास।</li>
            </ul>

            <hr />

            {/* ─── Paper IV, Part (A) ───────────────────────────────── */}
            <h3 id="mains-paper-iv-a">
              सामान्य अध्ययन चतुर्थ, खंड (अ) — दर्शनशास्त्र, मनोविज्ञान, लोक प्रशासन एवं केस स्टडी
            </h3>

            <h4>इकाई-1 भारतीय षड्दर्शन, दार्शनिक/विचारक, समाज सुधारक</h4>
            <ul>
              <li>भारतीय षड्दर्शन।</li>
              <li>सुकरात, प्लेटो, अरस्तू।</li>
              <li>महावीर, बुद्ध, आचार्य शंकर, चार्वाक, भर्तृहरि।</li>
              <li>गुरुनाक, कबीर, तुलसीदास, संत रविदास।</li>
              <li>
                रवींद्रनाथ टैगोर, राजा राममोहन राय, देवी अहिल्याबाई होल्कर, सावित्रीबाई फुले।
              </li>
              <li>
                स्वामी दयानंद सरस्वती, स्वामी विवेकानंद, महर्षि अरविंद, सर्वपल्ली राधाकृष्णन, डॉ. भीमराव अंबेडकर, पंडित दीनदयाल उपाध्याय।
              </li>
            </ul>

            <h4>इकाई-2 राष्ट्र निर्माण एवं नैतिक अवधारणाएँ</h4>
            <ul>
              <li>राष्ट्र की अवधारणा, शक्तियाँ और घटक।</li>
              <li>राष्ट्रीय सुरक्षा, हित और चरित्र।</li>
              <li>
                राष्ट्रीय सुरक्षा संचालन, सशस्त्र बल, निकाय, प्रभाग और जासूसी एजेंसियां।
              </li>
              <li>बुनियादी नैतिकता अवधारणाएं — भलाई, गुण, अहिंसा, जिम्मेदारी।</li>
              <li>नैतिकता और प्रशासन में भगवद्गीता की भूमिका।</li>
            </ul>

            <h4>इकाई-3 मानवीय व्यवहार एवं मनोचिकित्सा</h4>
            <ul>
              <li>
                मनोवृत्ति — विषय-वस्तु, तत्व, कार्य, मनोवृत्ति का निर्माण, मनोवृत्ति परिवर्तन, प्रेरक संचार, पूर्वाग्रह और भेदभाव, भारतीय संदर्भ में रूढ़िवादिता।
              </li>
              <li>
                अभिरुचि — सिविल सेवा के लिए अभिरुचि और बुनियादी मूल्य, सत्यनिष्ठा, निष्पक्षता और गैर-पक्षपात, वस्तुनिष्ठता, सार्वजनिक सेवा के प्रति समर्पण, कमजोर वर्गों के प्रति सहानुभूति, सहिष्णुता और करुणा।
              </li>
              <li>
                संवेगात्मक बुद्धि — अवधारणाएं, प्रशासन और शासन में उनकी उपयोगिता और अनुप्रयोग।
              </li>
              <li>व्यक्तिगत भिन्नताएँ — कारक, सिद्धांत और व्यवहार संबंधी अंतर।</li>
              <li>
                मानसिक विकार और मनोचिकित्सा — अवसाद, सामाजिक चिंता विकार, सिज़ोफ्रेनिया, सामाजिक भय, द्विध्रुवी विकार। मनोचिकित्सा — व्यक्ति केंद्रित चिकित्सा, व्यवहार चिकित्सा, तर्कसंगत भावनात्मक व्यवहार चिकित्सा, संज्ञानात्मक व्यवहार चिकित्सा, सकारात्मक चिकित्सा और पारिवारिक चिकित्सा।
              </li>
            </ul>

            <h4>इकाई-4 लोक प्रशासन में नैतिक मूल्य</h4>
            <ul>
              <li>
                मानवीय आवश्यकता और प्रेरणा — मानव व्यक्तित्व को प्रभावित करने वाले तत्व, कर्तव्यनिष्ठा, मूल्यों की भावना, जीवन-मूल्य, संवेदनशीलता, प्रौद्योगिकी और नैतिक मूल्य।
              </li>
              <li>
                लोक प्रशासन में नैतिकता और मूल्य — शासन में नैतिक तत्व (सत्यनिष्ठा, जवाबदेही और पारदर्शिता), नैतिक तर्क और नैतिक दुविधाएं, नैतिक मार्गदर्शन के स्रोत के रूप में अंतरात्मा, सिविल सेवकों के लिए आचार संहिता, शासन में उच्च मूल्यों का कार्यान्वयन।
              </li>
              <li>
                भ्रष्टाचार — प्रकार और कारण, प्रभाव, भ्रष्टाचार को कम करने के दृष्टिकोण, समाज, मीडिया, परिवार और व्हिसलब्लोअर की भूमिका, भ्रष्टाचार पर संयुक्त राष्ट्र सम्मेलन, भ्रष्टाचार का मापन, ट्रांसपेरेंसी इंटरनेशनल, लोकपाल और लोकायुक्त।
              </li>
            </ul>

            <h4>इकाई-5 केस स्टडी</h4>
            <ul>
              <li>प्रश्नपत्र के भाग-अ के पाठ्यक्रम की सामग्री पर आधारित।</li>
            </ul>

            <hr />

            {/* ─── Paper IV, Part (B) ───────────────────────────────── */}
            <h3 id="mains-paper-iv-b">
              सामान्य अध्ययन चतुर्थ, खंड (ब) — उद्यमिता, प्रबंधन, व्यक्तित्व विकास एवं केस स्टडी
            </h3>

            <h4>इकाई-1 उद्यमिता अवधारणा और विकास</h4>
            <ul>
              <li>उद्यमिता की अवधारणा और महत्व।</li>
              <li>उद्यमिता के लक्षण, सिद्धांत, नवाचार की विशेषताएं और महत्व।</li>
              <li>
                उद्यमिता की प्रक्रिया — रचनात्मकता, विचार निर्माण, विश्लेषण और व्यवसाय योजना।
              </li>
              <li>
                नए उद्यम प्रबंधन के लिए महत्वपूर्ण कारक और वैधानिक आवश्यकताएं; महिला उद्यमियों के सामने चुनौतियां।
              </li>
              <li>
                भारत में उद्यमिता का विकास — स्टार्टअप इंडिया, मेक इन इंडिया, उद्यमशीलता विकास को बढ़ावा देने वाले संगठन।
              </li>
            </ul>

            <h4>इकाई-2 व्यावसायिक संगठन एवं प्रबंधन</h4>
            <ul>
              <li>
                व्यवसाय — अवधारणा और महत्व, दायरा, प्रशासन और प्रबंधन, खरीद और सामग्री प्रबंधन।
              </li>
              <li>
                प्रबंधन प्रक्रिया, संसाधन प्रबंधन और प्रबंधन के कार्य — योजना, संगठन, निर्देशन, नियंत्रण, समन्वय, निर्णय लेना, प्रेरणा, नेतृत्व और संचार।
              </li>
              <li>समय प्रबंधन और संगठन।</li>
              <li>ब्रांडिंग, मार्केटिंग और नेटवर्किंग।</li>
            </ul>

            <h4>इकाई-3 प्रशासन एवं प्रबंधन</h4>
            <ul>
              <li>
                लोक प्रशासन में प्रबंधन के महत्वपूर्ण आयाम; मानव संसाधन प्रबंधन।
              </li>
              <li>
                वित्तीय प्रबंधन — लोक प्रशासन में इसका दायरा और महत्व।
              </li>
              <li>
                तनाव और संघर्ष प्रबंधन तकनीकें और लोक सेवा क्षेत्र में उनका महत्व।
              </li>
              <li>
                बहुलता का प्रशासन और प्रबंधन, लोक प्रशासन में अवसर और चुनौतियां।
              </li>
              <li>आपदा प्रबंधन।</li>
            </ul>

            <h4>इकाई-4 समग्र व्यक्तित्व विकास</h4>
            <ul>
              <li>समग्र व्यक्तित्व और राष्ट्रीय विकास।</li>
              <li>व्यक्तित्व विकास के विभिन्न घटक।</li>
              <li>सफलता की अवधारणाएं।</li>
              <li>सफलता प्राप्त करने में बाधाएं।</li>
              <li>सफलता के लिए जिम्मेदार कारक।</li>
              <li>
                असफलता से सीखना — असफलता को निरंतर सुधार और मूल्यवान आत्मनिरीक्षण के अवसर के रूप में स्वीकार करना।
              </li>
              <li>
                सरकारी कार्यक्रम का कार्यान्वयन — सफल कार्यान्वयन सुनिश्चित करने के लिए प्रभावी रणनीति की योजना बनाना।
              </li>
              <li>
                निम्नलिखित मुद्दों के संबंध में दृष्टिकोण और तथ्य — नागरिक भावना, संस्था के प्रति वफादारी, मतदाता जागरूकता कार्यक्रम, परिवहन प्रबंधन, मादक द्रव्यों के सेवन की प्रवृत्ति, खाद्य पदार्थों में मिलावट, नाइट कल्चर, मूल्य-आधारित जीवन और कानूनी जागरूकता कार्यक्रम।
              </li>
            </ul>

            <h4>इकाई-5 केस स्टडी</h4>
            <ul>
              <li>प्रश्नपत्र के भाग-ब के पाठ्यक्रम की सामग्री पर आधारित।</li>
            </ul>

            <hr />

            {/* ─── Paper V — General Hindi & Grammar ──────────────────── */}
            <h3 id="paper-v-hindi">पंचम प्रश्नपत्र — सामान्य हिन्दी एवं व्याकरण (200 अंक)</h3>

            <blockquote>
              <p>
                इस प्रश्नपत्र का स्तर स्नातक परीक्षा उत्तीर्ण छात्रों के समकक्ष होगा। इसका उद्देश्य उम्मीदवार की पढ़ने की समझ, भाषाई योग्यता, लेखन कौशल और हिन्दी में स्पष्ट और सही विचारों को व्यक्त करने की क्षमता का मूल्यांकन करना है।
              </p>
            </blockquote>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>भाग</th>
                    <th>विषय-वस्तु</th>
                    <th>अंक</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>(क)</td>
                    <td>अति लघुत्तरीय प्रश्न — निर्धारित संपूर्ण पाठ्यक्रम से</td>
                    <td>25 × 03 = 75</td>
                  </tr>
                  <tr>
                    <td>(ख)</td>
                    <td>
                      रस — अंग और प्रकार (5×1 = 05); छंद — दोहा, सोरठा, चौपाई (5×1 = 05)
                    </td>
                    <td>10</td>
                  </tr>
                  <tr>
                    <td>(ग)</td>
                    <td>
                      अनुवाद — हिन्दी से अंग्रेजी (5×3 = 15), अंग्रेजी से हिन्दी (5×3 = 15), प्रशासनिक शब्दावली: हिन्दी→अंग्रेजी (05 शब्द) &amp; अंग्रेजी→हिन्दी (05 शब्द) (10)
                    </td>
                    <td>40</td>
                  </tr>
                  <tr>
                    <td>(घ)</td>
                    <td>संधि एवं समास (5×2 = 10); मुहावरे एवं कहावतें (5×2 = 10)</td>
                    <td>20</td>
                  </tr>
                  <tr>
                    <td>(ङ)</td>
                    <td>
                      प्रारंभिक व्याकरण एवं शब्दावली (प्रत्येक 2 अंक) — विराम चिह्न, शब्द शक्तियां, विलोम शब्द, अनेक शब्दों के लिए एक शब्द, तत्सम एवं तद्भव शब्द, पर्यायवाची शब्द, शब्द-युग्म, वर्तनी शोधन, वाक्य संरचना एवं प्रकार, शब्दार्थ
                    </td>
                    <td>20</td>
                  </tr>
                  <tr>
                    <td>(च)</td>
                    <td>पल्लवन — रेखांकित या दी गई पंक्तियों का भाव पल्लवन</td>
                    <td>05</td>
                  </tr>
                  <tr>
                    <td>(छ)</td>
                    <td>
                      मध्यप्रदेश की प्रमुख बोलियाँ — मालवी, निमाड़ी, बघेली और बुंदेली (3+3+3+3)
                    </td>
                    <td>12</td>
                  </tr>
                  <tr>
                    <td>(ज)</td>
                    <td>अपठित गद्यांश</td>
                    <td>18</td>
                  </tr>
                  <tr>
                    <td />
                    <td>
                      <strong>कुल अंक</strong>
                    </td>
                    <td>
                      <strong>200</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <hr />

            {/* ─── Paper VI — Hindi Essay & Drafting ───────────────────── */}
            <h3 id="paper-vi-essay">षष्ठ प्रश्नपत्र — हिन्दी निबंध एवं प्रारूप लेखन (100 अंक)</h3>

            <blockquote>
              <p>
                इस प्रश्नपत्र का उद्देश्य उम्मीदवार के हिन्दी में अभिव्यक्ति और सामान्य हिन्दी ज्ञान का परीक्षण करना है। इसलिए उत्तर केवल हिन्दी में ही लिखे जाने चाहिए।
              </p>
            </blockquote>

            <p>
              <strong>1. प्रथम निबंध (≈1000 शब्द) — 50 अंक।</strong> निम्नलिखित विषयों से पूछा जा सकता है: विकसित भारत @2047, आत्मनिर्भर भारत की संकल्पना, गौरवशाली मध्यप्रदेश, अंतरिक्ष में भारत के बढ़ते कदम, म.प्र. का गौरवशाली इतिहास, पर्यावरण, विज्ञान, धर्म-अध्यात्म, विश्व ग्राम की अवधारणा, शिक्षा में गुणवत्ता, राष्ट्रीय शिक्षा नीति 2020, पारंपरिक कौशल आधारित व्यवसाय, आधुनिकीकरण, वैश्वीकरण, उदारीकरण, कृत्रिम बुद्धिमत्ता (AI), पारंपरिक खेल, सांस्कृतिक विरासत, सभ्यता और संस्कृति, धार्मिक-सांस्कृतिक पर्यटन, युवा नीति, योग और स्वास्थ्य, ई-मार्केटिंग, ई-कॉमर्स, नेतृत्व और विकास, सुशासन, नौकरशाही, लोकतंत्र में सिविल सेवाओं की भूमिका, जनजातीय विकास, स्वदेशी भाषाएँ, राष्ट्रीयता के विभिन्न मुद्दे, राष्ट्रीय एकता और सामाजिक समरसता, सामुदायिक जीवन, सामाजिक सरोकार, नवीकरणीय ऊर्जा, सतत् विकास लक्ष्य, समावेशी विकास, उपभोक्ता जागरूकता, नशीली दवाओं का खतरा, घरेलू हिंसा, बाहरी और आंतरिक सुरक्षा के मुद्दे, ईज ऑफ डूइंग बिजनेस, मानव जीवन पर सोशल मीडिया का प्रभाव, गौरवशाली भारतीय संस्कृति, वसुधैव कुटुंबकम, मानव जीवन में मूल्य और संस्कार, एक राष्ट्र एक स्वास्थ्य प्रणाली / नीति 2030, आदि।
            </p>

            <p>
              <strong>2. द्वितीय निबंध (≈500 शब्द) — 20 अंक।</strong> समसामयिक समस्याएं और उनका समाधान।
            </p>

            <p>
              <strong>3. प्रारूप लेखन (प्रारूप लेखन, ≈250 शब्द) — 15 अंक।</strong> शासकीय एवं अर्ध-शासकीय पत्र, परिपत्र, ज्ञापन, विज्ञापन, आदेश, पृष्ठांकन, अनुस्मारक, आदि।
            </p>

            <p>
              <strong>4. प्रतिवेदन लेखन (प्रतिवेदन, ≈250 शब्द) — 15 अंक।</strong> प्रतिवेदन, अधिसूचना, कार्यसूची, कार्यवृत्त (टिप्पण) लेखन।
            </p>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>प्रश्न</th>
                    <th>अधिकतम शब्द</th>
                    <th>पूर्णांक</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>प्रथम निबंध</td>
                    <td>≈1000</td>
                    <td>50</td>
                  </tr>
                  <tr>
                    <td>द्वितीय निबंध</td>
                    <td>≈500</td>
                    <td>20</td>
                  </tr>
                  <tr>
                    <td>प्रारूप लेखन</td>
                    <td>≈250</td>
                    <td>15</td>
                  </tr>
                  <tr>
                    <td>प्रतिवेदन लेखन</td>
                    <td>≈250</td>
                    <td>15</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>कुल अंक</strong>
                    </td>
                    <td />
                    <td>
                      <strong>100</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <hr />

            {/* ═══════════════════════════════════════════════════════════
                 QUICK REFERENCE SUMMARY
                ═══════════════════════════════════════════════════════════ */}
            <h2 id="quick-reference">Quick Reference Summary (संक्षिप्त संदर्भ)</h2>

            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>चरण</th>
                    <th>प्रश्नपत्र</th>
                    <th>कुल अंक</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>प्रारंभिक परीक्षा</td>
                    <td>2 (वस्तुनिष्ठ)</td>
                    <td>600 (योग्यता परीक्षा)</td>
                  </tr>
                  <tr>
                    <td>मुख्य परीक्षा</td>
                    <td>6 (वर्णनात्मक)</td>
                    <td>1500</td>
                  </tr>
                  <tr>
                    <td>साक्षात्कार</td>
                    <td>—</td>
                    <td>185</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>कुल योग</strong>
                    </td>
                    <td />
                    <td>
                      <strong>1685</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <MppscAeoOverlapAndStrategy locale="hi" />

            <blockquote>
              <p>
                <strong>अस्वीकरण (Disclaimer):</strong> यह पृष्ठ आधिकारिक MPPSC राज्य सेवा परीक्षा 2026 परीक्षा योजना एवं पाठ्यक्रम (दिनांक 05.01.2026) को पुनः प्रस्तुत करता है। किसी भी स्पष्टीकरण के लिए, अभ्यर्थियों को आधिकारिक वेबसाइट <strong><a href="https://mppsc.mp.gov.in" target="_blank" rel="noopener noreferrer">https://mppsc.mp.gov.in</a></strong> पर जाना चाहिए।
              </p>
            </blockquote>
          </div>
        </Container>
      </Section>

      {/* ─── Frequently Asked Questions (Accordion) ────────────────────── */}
      <Section className="bg-muted/30">
        <Container size="narrow">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">अक्सर पूछे जाने वाले प्रश्न</span>
            <h2 id="faqs" className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              MPPSC Syllabus 2026 FAQs
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              मध्य प्रदेश लोक सेवा आयोग परीक्षा पैटर्न व सिलेबस से जुड़े जरूरी सवाल-जवाब
            </p>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {(examPage?.faqs?.length ? examPage.faqs : faqs).map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-base font-semibold">
                  {f.question}
                </AccordionTrigger>
                <AccordionContent className="text-foreground/80 leading-relaxed text-sm">
                  {f.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <ExamPageChangelog examPage={examPage} locale="hi" />
        </Container>
      </Section>

      <JsonLd
        data={jsonLdGraph([
          breadcrumb,
          article,
          faqJsonLd((examPage?.faqs?.length ? examPage.faqs : faqs).map((f) => ({ question: f.question, answer: f.answer }))),
        ])}
      />
    </>
  );
}
