"use client";

import { useState } from "react";
import Link from "next/link";
import type { ExamPage } from "@/lib/content/types";

export function MppscStructureInfographic({ locale }: { locale: "hi" | "en" }) {
  const isHi = locale === "hi";
  return (
    <figure className="my-8 rounded-2xl border border-border bg-card p-4 shadow-sm not-prose">
      <img
        src="/images/mppsc-exam-structure.svg"
        alt={
          isHi
            ? "MPPSC राज्य सेवा परीक्षा 3-चरणीय पैटर्न: प्रारंभिक परीक्षा (600 अंक, 3R-W नेगेटिव मार्किंग), मुख्य परीक्षा (1500 अंक, 6 पेपर) और साक्षात्कार (185 अंक) — कुल मेरिट 1685 अंक"
            : "MPPSC State Service Exam 3-Stage Structure: Prelims (600 marks, 3R-W negative marking), Mains (1500 marks, 6 papers), and Interview (185 marks) — Final Merit 1685 Marks"
        }
        width={960}
        height={440}
        loading="lazy"
        className="w-full h-auto rounded-xl"
      />
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">
        {isHi
          ? "MPPSC राज्य सेवा परीक्षा संरचना (आधिकारिक 2026 परीक्षा योजना पर आधारित) — आकार IAS"
          : "MPPSC State Service Examination Structure (based on official 2026 scheme) — Aakar IAS"}
      </figcaption>
    </figure>
  );
}

export function LiteYouTubeVideo({ video }: { video?: ExamPage["video"] }) {
  const [loaded, setLoaded] = useState(false);
  if (!video?.youtubeId) return null;

  return (
    <div className="my-8 rounded-2xl border border-border bg-card overflow-hidden shadow-sm not-prose">
      <div className="aspect-video relative bg-black">
        {loaded ? (
          <iframe
            className="w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`}
            title={video.title || "MPPSC Syllabus Walkthrough — Aakar IAS"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="w-full h-full flex flex-col items-center justify-center bg-secondary text-white gap-3 group cursor-pointer"
            aria-label={`Play video: ${video.title || "MPPSC Syllabus Guide"}`}
          >
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition group-hover:scale-105">
              ▶
            </span>
            <span className="text-sm font-semibold px-4 text-center">
              {video.title || "Watch MPPSC Syllabus Video Guide"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export function MppscAeoOverlapAndStrategy({ locale }: { locale: "hi" | "en" }) {
  const isHi = locale === "hi";
  const prefix = isHi ? "" : "/en";

  const overlapRows = isHi
    ? [
        { prelims: "Unit 1 & 2: भारत व मध्यप्रदेश का इतिहास", mains: "Mains GS-1 (Part A — इतिहास, 150 अंक)", share: "अति उच्च (~75%)" },
        { prelims: "Unit 3 & 4: भारत व मध्यप्रदेश का भूगोल", mains: "Mains GS-1 (Part B — भूगोल, 150 अंक)", share: "उच्च (~70%)" },
        { prelims: "Unit 5: भारत व म.प्र. की संवैधानिक व्यवस्था", mains: "Mains GS-2 (Part A — राजव्यवस्था, 150 अंक)", share: "अति उच्च (~80%)" },
        { prelims: "Unit 6: भारत व म.प्र. की अर्थव्यवस्था", mains: "Mains GS-3 (Part A — अर्थशास्त्र, 150 अंक)", share: "उच्च (~65%)" },
        { prelims: "Unit 7 & 9: विज्ञान, पर्यावरण, स्वास्थ्य व ICT", mains: "Mains GS-3 (Part B — विज्ञान एवं तकनीक, 150 अंक)", share: "उच्च (~65%)" },
        { prelims: "Unit 10: मध्यप्रदेश की जनजातियाँ एवं लोक संस्कृति", mains: "Mains GS-1, GS-2 (समाजशास्त्र) व निबंध", share: "अति उच्च (MP-विशेष)" },
      ]
    : [
        { prelims: "Unit 1 & 2: History of India & Madhya Pradesh", mains: "Mains GS-1 (Part A — History, 150 Marks)", share: "Very High (~75%)" },
        { prelims: "Unit 3 & 4: Geography of India & Madhya Pradesh", mains: "Mains GS-1 (Part B — Geography, 150 Marks)", share: "High (~70%)" },
        { prelims: "Unit 5: Constitutional System of India & MP", mains: "Mains GS-2 (Part A — Polity, 150 Marks)", share: "Very High (~80%)" },
        { prelims: "Unit 6: Economy of India & Madhya Pradesh", mains: "Mains GS-3 (Part A — Economics, 150 Marks)", share: "High (~65%)" },
        { prelims: "Unit 7 & 9: Science, Environment, Health & ICT", mains: "Mains GS-3 (Part B — Sci-Tech, 150 Marks)", share: "High (~65%)" },
        { prelims: "Unit 10: Tribes, Folk Culture & Literature of MP", mains: "Mains GS-1, GS-2 (Sociology) & Essay", share: "Very High (MP-Core)" },
      ];

  const clusterLinks = isHi
    ? [
        { title: "MPPSC Prelims 10 Units सिलेबस", href: "/mppsc/prelims-syllabus" },
        { title: "MPPSC Mains Paper 1–6 सिलेबस", href: "/mppsc/mains-syllabus" },
        { title: "MPPSC पिछले वर्षों के प्रश्नपत्र (PYQ)", href: "/mppsc/previous-year-papers" },
        { title: "MPPSC स्टैटिक GK व यूनिट नोट्स", href: "/mppsc-notes" },
        { title: "MPPSC बेस्ट बुकलिस्ट व NCERT", href: "/mppsc/books-and-ncert-list" },
        { title: "NCERT बुक्स फॉर MPPSC", href: "/ncert-books-for-mppsc" },
        { title: "MPPSC Mains बुक्स", href: "/mppsc-mains-books" },
        { title: "MPPSC Mains उत्तर लेखन अभ्यास", href: "/mppsc-mains-answer-writing" },
        { title: "दैनिक MPPSC करंट अफेयर्स", href: "/mppsc-current-affairs" },
        { title: "MPPSC टॉपर्स की उत्तर पुस्तिकाएँ", href: "/mppsc/toppers-copy" },
        { title: "MPPSC ऑनलाइन कोर्सेस", href: "/online-courses" },
        { title: "MPPSC टेस्ट सीरीज़", href: "/test-series" },
      ]
    : [
        { title: "MPPSC Prelims 10 Units Syllabus", href: "/en/mppsc/prelims-syllabus" },
        { title: "MPPSC Mains Paper 1–6 Syllabus", href: "/en/mppsc/mains-syllabus" },
        { title: "MPPSC Previous Year Papers (PYQ)", href: "/en/mppsc/previous-year-papers" },
        { title: "MPPSC Static GK & Unit Notes", href: "/mppsc-notes" },
        { title: "MPPSC Booklist & NCERT Guide", href: "/en/mppsc/books-and-ncert-list" },
        { title: "NCERT Books for MPPSC", href: "/ncert-books-for-mppsc" },
        { title: "MPPSC Mains Reference Books", href: "/mppsc-mains-books" },
        { title: "MPPSC Mains Answer Writing", href: "/mppsc-mains-answer-writing" },
        { title: "Daily MPPSC Current Affairs", href: "/en/mppsc-current-affairs" },
        { title: "MPPSC Toppers' Answer Copies", href: "/en/mppsc/toppers-copy" },
        { title: "MPPSC Online Courses", href: "/en/online-courses" },
        { title: "MPPSC Test Series", href: "/en/test-series" },
      ];

  return (
    <div className="my-10 space-y-10">
      {/* MP-Specific Checklist */}
      <section aria-labelledby="mp-specific-heading">
        <h2 id="mp-specific-heading">
          {isHi
            ? "MP-विशेष विषय चेकलिस्ट (MP-Specific Syllabus Weightage)"
            : "MP-Specific Topics Checklist (High-Weightage MPPSC Core)"}
        </h2>
        <p>
          {isHi
            ? "MPPSC प्रारंभिक और मुख्य परीक्षा दोनों में मध्यप्रदेश-आधारित इकाइयों से लगभग 35% से 40% प्रश्न पूछे जाते हैं। नीचे दी गई चेकलिस्ट को प्राथमिकता दें:"
            : "Madhya Pradesh-specific units contribute roughly 35% to 40% of questions in both MPPSC Prelims and Mains. Prioritize these core MP modules first:"}
        </p>
        <ul>
          <li>
            <strong>{isHi ? "Prelims Unit 2 (म.प्र. इतिहास, संस्कृति एवं साहित्य):" : "Prelims Unit 2 (MP History, Culture & Literature):"}</strong>{" "}
            {isHi ? "प्रमुख राजवंश, स्वतंत्रता संग्राम, लोककला, साहित्यकार एवं विश्व धरोहर स्थल।" : "Major dynasties, freedom movement in MP, folk arts, literary figures, and heritage sites."}
          </li>
          <li>
            <strong>{isHi ? "Prelims Unit 4 (म.प्र. भूगोल):" : "Prelims Unit 4 (MP Geography):"}</strong>{" "}
            {isHi ? "वन, नदियाँ, पहाड़, जलवायु, मृदा, प्रमुख खनिज, सिंचाई व ऊर्जा परियोजनाएँ।" : "Forests, rivers, mountains, climate, soils, minerals, irrigation, and energy projects."}
          </li>
          <li>
            <strong>{isHi ? "Prelims Unit 5 & 6 (म.प्र. राजव्यवस्था व अर्थव्यवस्था):" : "Prelims Unit 5 & 6 (MP Polity & Economy):"}</strong>{" "}
            {isHi ? "राज्यपाल, मंत्रिमंडल, पंचायती राज (73वाँ/74वाँ संशोधन), जनगणना, कृषि व औद्योगिक विकास।" : "Governor, Council of Ministers, Panchayati Raj, Census data, agriculture, and industrial growth."}
          </li>
          <li>
            <strong>{isHi ? "Prelims Unit 10 (म.प्र. की जनजातियाँ):" : "Prelims Unit 10 (Tribes of Madhya Pradesh):"}</strong>{" "}
            {isHi ? "विशेष पिछड़ी जनजातियाँ (PVTG), संवैधानिक प्रावधान, जनजातीय व्यक्तित्व, संग्रहालय व लोक संस्कृति।" : "PVTGs (Baiga, Bharia, Sahariya), constitutional safeguards, tribal freedom fighters, and folk culture."}
          </li>
          <li>
            <strong>{isHi ? "Prelims Unit 8 (म.प्र. समसामयिकी):" : "Prelims Unit 8 (MP Current Affairs):"}</strong>{" "}
            {isHi ? "राज्य बजट, आर्थिक सर्वेक्षण, सरकारी योजनाएँ, पुरस्कार व खेल।" : "MP Budget, Economic Survey, state welfare schemes, state awards, and sports."}
          </li>
        </ul>
      </section>

      {/* Prelims-Mains Overlap Table */}
      <section aria-labelledby="overlap-heading">
        <h2 id="overlap-heading">
          {isHi
            ? "Prelims व Mains सिलेबस ओवरलैप तालिका (Integrated Overlap)"
            : "MPPSC Prelims & Mains Syllabus Overlap Matrix"}
        </h2>
        <p>
          {isHi
            ? "प्रारंभिक और मुख्य परीक्षा के लगभग 65–70% विषय समान हैं। एकीकृत तैयारी से आप दोनों चरणों का सिलेबस एक साथ पूरा कर सकते हैं:"
            : "Roughly 65–70% of Prelims and Mains topics overlap. Preparing them together saves months of revision time:"}
        </p>
        <div className="overflow-x-auto not-prose my-4 rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#20698f] text-white">
              <tr>
                <th className="p-3 font-semibold">{isHi ? "Prelims इकाई" : "Prelims Unit"}</th>
                <th className="p-3 font-semibold">{isHi ? "Mains प्रश्नपत्र" : "Mains Paper"}</th>
                <th className="p-3 font-semibold">{isHi ? "ओवरलैप स्तर" : "Overlap"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {overlapRows.map((row, idx) => (
                <tr key={idx} className="align-top">
                  <td className="p-3">{row.prelims}</td>
                  <td className="p-3">{row.mains}</td>
                  <td className="p-3 font-semibold text-primary">{row.share}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Study Strategy */}
      <section aria-labelledby="strategy-heading">
        <h2 id="strategy-heading">
          {isHi
            ? "MPPSC तैयारी रणनीति: 7-सप्ताह Prelims व 6-माह एकीकृत योजना"
            : "MPPSC Preparation Strategy: 7-Week Prelims & 6-Month Integrated Plan"}
        </h2>
        <p>
          {isHi
            ? "नए पैटर्न (3R - W नेगेटिव मार्किंग) में सफलता के लिए केवल रटना पर्याप्त नहीं है; अवधारणात्मक स्पष्टता, PYQ विश्लेषण और नियमित टेस्ट अभ्यास आवश्यक है।"
            : "With 1/3rd (3R - W) negative marking in Prelims and structured 1500-mark Mains, success requires conceptual clarity, PYQ mastery, and timed practice."}
        </p>
        <ul>
          <li>
            <strong>{isHi ? "6-माह एकीकृत चरण (Mains + Prelims):" : "6-Month Integrated Phase (Mains + Prelims):"}</strong>{" "}
            {isHi ? "पहले 4 माह GS-1, GS-2, GS-3 और Unit 10 के साझा विषय पढ़ें और " : "Spend the first 4 months on overlapping GS-1/2/3 & Unit 10 topics alongside "}
            <Link href="/mppsc-mains-answer-writing">
              {isHi ? "दैनिक उत्तर लेखन अभ्यास" : "daily Mains answer writing"}
            </Link>
            {isHi ? " करें। आधार मजबूत करने के लिए " : ". Build fundamentals using "}
            <Link href="/ncert-books-for-mppsc">
              {isHi ? "MPPSC NCERT पुस्तक सूची" : "MPPSC NCERT booklist"}
            </Link>
            {isHi ? " व " : " and "}
            <Link href="/mppsc-mains-books">
              {isHi ? "Mains मानक पुस्तकें" : "Mains standard books"}
            </Link>
            {isHi ? " देखें।" : "."}
          </li>
          <li>
            <strong>{isHi ? "7-सप्ताह Prelims फोकस स्प्रिंट:" : "7-Week Prelims Focus Sprint:"}</strong>{" "}
            {isHi ? "सप्ताह 1–3 में MP-विशेष इकाइयाँ (Unit 2, 4, 5, 6, 10) दोहराएँ; सप्ताह 4–5 में " : "Weeks 1–3: Revise MP-specific units (2, 4, 5, 6, 10); Weeks 4–5: "}
            <Link href={`${prefix}/mppsc-current-affairs`}>
              {isHi ? "MPPSC करंट अफेयर्स" : "MPPSC Current Affairs"}
            </Link>
            {isHi ? " व Unit 9 (ICT) पूरा करें; सप्ताह 6–7 में " : " & Unit 9 (ICT); Weeks 6–7: Solve "}
            <Link href={`${prefix}/mppsc/previous-year-papers`}>
              {isHi ? "पिछले वर्षों के प्रश्नपत्र (PYQ)" : "Previous Year Question Papers (PYQs)"}
            </Link>
            {isHi ? " व " : " and "}
            <Link href={`${prefix}/test-series`}>
              {isHi ? "मॉक टेस्ट सीरीज़" : "full-length Mock Test Series"}
            </Link>
            {isHi ? " हल करें।" : "."}
          </li>
        </ul>
      </section>

      {/* Topic Cluster Hub Cards */}
      <section aria-labelledby="cluster-heading" className="not-prose rounded-2xl border border-primary/20 bg-primary/5 p-6">
        <h2 id="cluster-heading" className="text-xl font-bold text-foreground">
          {isHi ? "MPPSC परीक्षा तैयारी के महत्वपूर्ण संसाधन" : "Complete MPPSC Preparation Hub"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {isHi
            ? "सिलेबस के साथ नोट्स, PYQ, बुकलिस्ट और टेस्ट सीरीज़ से अपनी तैयारी पूरी करें:"
            : "Explore notes, PYQs, booklists, toppers' copies, and test series linked to this syllabus:"}
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {clusterLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground hover:border-primary hover:text-primary transition"
            >
              <span>{item.title}</span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
