import { createClient } from "@sanity/client";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

// Load env.local explicitly
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const {
  NEXT_PUBLIC_SANITY_PROJECT_ID: projectId,
  NEXT_PUBLIC_SANITY_DATASET: dataset,
  SANITY_API_WRITE_TOKEN: token,
} = process.env;

if (!projectId || !dataset || !token) {
  console.error("❌ Missing Sanity variables in .env.local!");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2024-10-01",
  useCdn: false,
});

// Helper function to sanitize text by stripping zero-width unicode characters
function sanitizeText(str: string): string {
  if (!str) return "";
  return str.replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "").trim();
}

function createTable(key: string, caption: string, headers: string[], rows: string[][]): any {
  const cleanedHeaders = headers.map(sanitizeText);
  const cleanedRows = rows.map((r) => r.map(sanitizeText));
  return {
    _key: key,
    _type: "table",
    table: {
      caption: sanitizeText(caption),
      headers: cleanedHeaders,
      rows: cleanedRows,
    },
  };
}

async function main() {
  console.log("🚀 Starting upload process for 'Delimitation Bill 2026 & MP Seats' Article...");

  const imagePaths = {
    cover: path.resolve(process.cwd(), "public/images/blog/delimitation-bill-2026-mp-seats-cover.jpg"),
    vidhanSabha: path.resolve(process.cwd(), "public/images/blog/indian-constitution-article-3-parliament-state-renaming.jpg"),
  };

  if (!fs.existsSync(imagePaths.cover) || !fs.existsSync(imagePaths.vidhanSabha)) {
    console.error("❌ Required images not found in public/images/blog/");
    process.exit(1);
  }

  // 1. Upload Cover Banner Image
  console.log("📸 Uploading cover banner image to Sanity...");
  const coverStream = fs.createReadStream(imagePaths.cover);
  const coverAsset = await client.assets.upload("image", coverStream, {
    filename: "delimitation-bill-2026-mp-seats-cover.jpg",
    contentType: "image/jpeg",
  });
  console.log("✔ Uploaded Cover Image. Asset ID:", coverAsset._id);

  // 2. Upload Supporting MP Vidhan Sabha Image
  console.log("📸 Uploading MP Vidhan Sabha architectural image to Sanity...");
  const vsStream = fs.createReadStream(imagePaths.vidhanSabha);
  const vsAsset = await client.assets.upload("image", vsStream, {
    filename: "mp-vidhan-sabha-bhopal-delimitation.jpg",
    contentType: "image/jpeg",
  });
  console.log("✔ Uploaded Supporting Image. Asset ID:", vsAsset._id);

  const docSlug = "delimitation-bill-2026-madhya-pradesh-seats-women-reservation";
  const publishedAt = "2026-12-03T13:30:00Z";

  const targetDocIds = [
    { docId: "ca-delimitation-bill-2026-mp-seats", type: "currentAffairs" },
    { docId: "gk-delimitation-bill-2026-mp-seats", type: "staticGk" },
  ];

  for (const { docId, type } of targetDocIds) {
    console.log(`📌 Upserting document ${docId}...`);

    const articlePayload = {
      _type: type,
      title: "परिसीमन विधेयक 2026: मध्य प्रदेश में कितनी बढ़ेंगी लोकसभा और विधानसभा सीटें? जानिए पूरा गणित | MPPSC & UPSC",
      titleEn: "Delimitation Bill 2026: How Many Lok Sabha & Vidhan Sabha Seats Will Increase in Madhya Pradesh? Complete Math & Exam Notes | MPPSC & UPSC",
      slug: { _type: "slug", current: docSlug },
      publishedAt: publishedAt,
      date: "2026-12-03",
      ca_date: "2026-12-03",
      readingTime: 14,
      category: {
        _type: "reference",
        _ref: "cat-polity", // राजव्यवस्था
      },
      author: {
        _type: "reference",
        _ref: "author-aakar-ias-team",
      },
      tags: [
        { _type: "reference", _ref: "tag-mppsc", _key: "t-mppsc" },
        { _type: "reference", _ref: "tag-mp-ca", _key: "t-mpca" },
        { _type: "reference", _ref: "tag-upsc", _key: "t-upsc" },
        { _type: "reference", _ref: "tag-national-affairs", _key: "t-nat" },
        { _type: "reference", _ref: "tag-prelims", _key: "t-prelims" },
        { _type: "reference", _ref: "tag-mains", _key: "t-mains" },
      ],
      syllabus: [
        "MPPSC Prelims 2026 Unit 5 (भारत एवं मध्य प्रदेश की संवैधानिक व्यवस्था / संसद, विधानसभा एवं निर्वाचन)",
        "MPPSC Mains 2026 Paper 2 Part A (भारतीय संविधान: संशोधन, परिसीमन आयोग एवं महिला आरक्षण)",
        "UPSC CSE GS Paper 2 (Parliament and State Legislatures: Structure, Delimitation, Constitutional Amendments)",
      ],
      featuredImage: {
        _type: "image",
        asset: {
          _type: "reference",
          _ref: coverAsset._id,
        },
        alt: "परिसीमन विधेयक 2026 और मध्य प्रदेश में लोकसभा विधानसभा सीटों में संभावित वृद्धि Constitution 132nd Amendment Bill",
        caption: "संविधान (132वाँ संशोधन) विधेयक, 2026 एवं परिसीमन (द्वितीय) विधेयक: मध्य प्रदेश में संभावित सीट विस्तार व 33% महिला आरक्षण",
      },
      excerpt: "परिसीमन विधेयक 2026 क्या है? जानें 33% महिला आरक्षण, संविधान (132वाँ संशोधन) विधेयक 2026, मध्य प्रदेश में संभावित 44 लोकसभा और 345 विधानसभा सीटों का गणित, परिसीमन का इतिहास (1952-2008) और MPPSC व UPSC के महत्वपूर्ण तथ्य।",
      excerptEn: "What is the Delimitation Bill 2026 (Constitution 132nd Amendment Bill)? Understand the 50% seat expansion math for Madhya Pradesh (29 to ~44 Lok Sabha & 230 to 345 Vidhan Sabha seats), 33% women's reservation, delimitation history, and MPPSC/UPSC exam notes.",
      keywords: [
        "परिसीमन विधेयक 2026",
        "Delimitation Bill 2026",
        "परिसीमन विधेयक 2026 क्या है",
        "parisiman vidheyak 2026",
        "parisiman bill 2026 kya hai",
        "मध्य प्रदेश में परिसीमन 2026",
        "MP Delimitation 2026",
        "परिसीमन क्या है",
        "MP विधानसभा सीटें 2026",
        "मध्य प्रदेश लोकसभा सीटें 29 से 44",
        "मध्य प्रदेश विधानसभा सीटें 230 से 345",
        "33 प्रतिशत महिला आरक्षण",
        "संविधान 132वाँ संशोधन विधेयक 2026",
        "Constitution 132nd Amendment Bill 2026",
        "लोकसभा सदस्यों की संख्या 543 से बढ़ाकर 850",
        "Delimitation Commission of India",
        "महिला आरक्षण विधेयक 2026",
        "Nari Shakti Vandan Adhiniyam 106th Amendment",
        "Article 81 82 170 334A Indian Constitution",
        "MPPSC Current Affairs 2026",
        "delimitation bill 2026 current affairs hindi",
      ],
      sources: [
        {
          label: "PRS India – संविधान (132वाँ संशोधन) विधेयक, 2026",
          url: "https://prsindia.org/billtrack/the-constitution-132nd-amendment-bill-2026",
        },
        {
          label: "PRS India – परिसीमन (द्वितीय) विधेयक, 2026",
          url: "https://prsindia.org/billtrack/the-delimitation-second-bill-2026",
        },
        {
          label: "PRS India – 132वें संविधान संशोधन विधेयक का विस्तृत विश्लेषण (PDF)",
          url: "https://prsindia.org/files/bills_acts/bills_parliament/2026/Summary_Constitution_%28132nd%29_Amendment_Bill_2026.pdf",
        },
        {
          label: "The Indian Express – राज्यसभा की प्रक्रिया और राज्यों की मंजूरी",
          url: "https://indianexpress.com/article/india/delimitation-linked-bills-in-rajya-sabha-today-what-next-10989129/",
        },
        {
          label: "DD India – 3 दिसंबर 2026 की संसदीय कार्यवाही",
          url: "https://ddindia.co.in/2026/12/rajya-sabha-to-resume-debate-on-delimitation-bills-voting-scheduled-today/",
        },
      ],
      nextArticle: {
        _type: "reference",
        _ref: "ca-constitution-day-2026",
      },
      sections: [
        // Section 1: परिसीमन विधेयक 2026 परिचय एवं त्वरित सारणी
        {
          _key: "sec-overview",
          kind: "whyInNews",
          title: "1. परिसीमन विधेयक 2026: एक नजर में एवं मध्य प्रदेश पर प्रभाव (Overview)",
          titleEn: "1. Delimitation Bill 2026 at a Glance & Impact on Madhya Pradesh",
          body: [
            {
              _key: "blk-ov-1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "**परिसीमन विधेयक 2026 (Delimitation Bill 2026)** देश की चुनावी और राजनीतिक व्यवस्था में ऐतिहासिक बदलाव का प्रस्ताव लेकर आया है। **परिसीमन** का अर्थ जनसंख्या और संवैधानिक प्रावधानों के आधार पर लोकसभा तथा राज्य विधानसभाओं के निर्वाचन क्षेत्रों की सीमाओं और सीटों का पुनर्निर्धारण करना है। इसके तहत लोकसभा और राज्य विधानसभाओं की सीटों में **50 प्रतिशत तक वृद्धि**, निर्वाचन क्षेत्रों का पुनर्निर्धारण और महिलाओं के लिए **33 प्रतिशत आरक्षण** लागू करने का रास्ता तैयार किया जा रहा है।",
                },
              ],
            },
            {
              _key: "blk-ov-2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "**मध्य प्रदेश के संदर्भ में प्रभाव:** मध्य प्रदेश में वर्तमान में **29 लोकसभा सीटें** और **230 विधानसभा सीटें** हैं। प्रस्तावित 50 प्रतिशत वृद्धि के गणितीय आधार पर राज्य में लोकसभा सीटें **लगभग 44** और विधानसभा सीटें **345** तक पहुँच सकती हैं। हालांकि, अंतिम आधिकारिक संख्या **परिसीमन आयोग** के निर्णय और लागू संवैधानिक प्रक्रिया पर निर्भर करेगी।",
                },
              ],
            },
            {
              _key: "blk-ov-h3",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "परिसीमन विधेयक 2026: प्रमुख तथ्य सारणी",
                },
              ],
            },
            createTable(
              "tbl-overview",
              "संविधान (132वाँ संशोधन) विधेयक, 2026 — प्रमुख विवरण",
              ["महत्वपूर्ण जानकारी (Attribute)", "विवरण (Official Details)"],
              [
                ["विधेयक का नाम", "संविधान (132वाँ संशोधन) विधेयक, 2026"],
                ["अंग्रेजी नाम", "Constitution (132nd Amendment) Bill, 2026"],
                ["सह-विधेयक", "परिसीमन (द्वितीय) विधेयक, 2026 एवं संघ राज्य क्षेत्र विधि (संशोधन) द्वितीय विधेयक, 2026"],
                ["लोकसभा में पेश", "30 नवंबर 2026"],
                ["लोकसभा से पारित", "1 दिसंबर 2026"],
                ["मुख्य उद्देश्य", "परिसीमन और 33% महिला आरक्षण के क्रियान्वयन का मार्ग तैयार करना"],
                ["प्रस्तावित सीट वृद्धि", "50 प्रतिशत (सभी राज्यों एवं केंद्रशासित प्रदेशों में)"],
                ["लोकसभा की प्रस्तावित अधिकतम सीमा", "850 सदस्य (राज्यों से अधिकतम 815 + केंद्रशासित प्रदेशों से 35)"],
                ["विधानसभा की प्रस्तावित अधिकतम सीमा", "650 सदस्य (वर्तमान 500 से बढ़ाकर)"],
                ["महिला आरक्षण", "33 प्रतिशत (106वाँ संविधान संशोधन अधिनियम, 2023 के अनुरूप)"],
                ["संबंधित संवैधानिक अनुच्छेद", "अनुच्छेद 81, 82, 170, 327, 329, 334A और 368"],
              ]
            ),
            {
              _key: "blk-ov-status",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **संसदीय प्रक्रिया एवं वर्तमान स्थिति (3 दिसंबर 2026):** यह विधेयक **1 दिसंबर 2026** को लोकसभा से पारित हो चुका है। **3 दिसंबर 2026** को राज्यसभा में इस पर चर्चा एवं मत विभाजन की कार्यवाही हुई (जिसमें विचार करने के प्रस्ताव पर **177–65** का मतदान दर्ज किया गया; उल्लेखनीय है कि अप्रैल 2026 में पूर्व में लाए गए 131वें संविधान संशोधन विधेयक को आवश्यक बहुमत नहीं मिल सका था)। अनुच्छेद 368 के तहत इस विधेयक के कानून बनने के लिए संसद के दोनों सदनों से विशेष बहुमत, **कम से कम आधे राज्यों की विधानसभाओं के अनुमोदन** तथा **राष्ट्रपति की स्वीकृति** की संवैधानिक प्रक्रिया पूरी होना आवश्यक है।",
                },
              ],
            },
          ],
          bodyEn: [
            {
              _key: "blk-en-ov-1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "The **Delimitation Bill 2026** (anchored by the **Constitution (132nd Amendment) Bill, 2026**) introduces a transformative legislative framework for India's electoral architecture. **Delimitation** refers to redrawing the boundaries and seat allocations of Lok Sabha and State Legislative Assembly constituencies based on population and constitutional mandates. The package proposes up to a **50% expansion in parliamentary and assembly seats** while paving the way to implement **33% women's reservation**.",
                },
              ],
            },
            {
              _key: "blk-en-ov-2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "**Impact on Madhya Pradesh:** Currently, Madhya Pradesh has **29 Lok Sabha seats** and **230 Vidhan Sabha seats**. Based on the proposed 50% expansion formula, MP's Lok Sabha tally could rise to **approximately 44 seats** and Vidhan Sabha strength to **345 seats**, subject to final determination by the Delimitation Commission.",
                },
              ],
            },
            {
              _key: "blk-en-ov-h3",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "Delimitation Bill 2026: Key Facts Table",
                },
              ],
            },
            createTable(
              "tbl-en-overview",
              "Constitution (132nd Amendment) Bill, 2026 — Key Details",
              ["Attribute", "Official Details"],
              [
                ["Bill Title", "Constitution (132nd Amendment) Bill, 2026"],
                ["Companion Bills", "Delimitation (Second) Bill, 2026 & Union Territories Laws (Amendment) Second Bill, 2026"],
                ["Introduced in Lok Sabha", "November 30, 2026"],
                ["Passed by Lok Sabha", "December 1, 2026"],
                ["Primary Objective", "Enable delimitation expansion and operationalize 33% women's reservation"],
                ["Proposed Seat Expansion", "50% across States and Union Territories"],
                ["Proposed Lok Sabha Ceiling", "850 members (up to 815 from States + 35 from UTs)"],
                ["Proposed Assembly Ceiling", "650 members (raised from 500)"],
                ["Women's Reservation", "33% (under 106th Constitutional Amendment Act, 2023)"],
                ["Key Constitutional Articles", "Articles 81, 82, 170, 327, 329, 334A, and 368"],
              ]
            ),
            {
              _key: "blk-en-ov-status",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **Parliamentary Status (December 3, 2026):** Passed by the Lok Sabha on **December 1, 2026**, the legislative package entered Rajya Sabha consideration and voting on **December 3, 2026** (recording **177–65** on the consideration motion, following an earlier unsuccessful attempt with the 131st Amendment Bill in April 2026). Under Article 368(2), final enactment requires passage by special majority in both Houses, **ratification by at least half of the State Legislatures**, and **Presidential Assent**.",
                },
              ],
            },
          ],
        },

        // Section 2: परिसीमन क्या है और 132वें संशोधन विधेयक के 6 प्रमुख प्रावधान
        {
          _key: "sec-provisions",
          kind: "issues",
          title: "2. परिसीमन क्या है एवं संविधान (132वाँ संशोधन) विधेयक 2026 के प्रमुख प्रावधान",
          titleEn: "2. What is Delimitation & 6 Major Provisions of Constitution (132nd Amendment) Bill 2026",
          body: [
            {
              _key: "blk-pr-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "परिसीमन क्या है? (What is Delimitation?) एवं इसके 5 उद्देश्य",
                },
              ],
            },
            {
              _key: "blk-pr-1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "सरल शब्दों में, जब किसी क्षेत्र की जनसंख्या में बदलाव होता है, तो वहां के मतदाताओं को उचित राजनीतिक प्रतिनिधित्व देने के लिए निर्वाचन क्षेत्रों की सीमाओं और उनकी संरचना में बदलाव किया जाता है। इसी संवैधानिक प्रक्रिया को **परिसीमन (Delimitation)** कहा जाता है। इसके 5 प्रमुख उद्देश्य हैं:",
                },
              ],
            },
            {
              _key: "blk-pr-b1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1. आनुपातिक प्रतिनिधित्व:** जनसंख्या के अनुपात में समान एवं न्यायसंगत राजनीतिक प्रतिनिधित्व सुनिश्चित करना।",
                },
              ],
            },
            {
              _key: "blk-pr-b2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **2. जनसंख्या असमानता में कमी:** निर्वाचन क्षेत्रों के बीच मतदाता संख्या की भारी असमानता को कम करना।",
                },
              ],
            },
            {
              _key: "blk-pr-b3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **3. भौगोलिक पुनर्निर्धारण:** निर्वाचन क्षेत्रों की भौगोलिक व प्रशासनिक सीमाओं का वैज्ञानिक पुनर्निर्धारण करना।",
                },
              ],
            },
            {
              _key: "blk-pr-b4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **4. SC/ST आरक्षण निर्धारण:** अनुसूचित जाति (SC) और अनुसूचित जनजाति (ST) के लिए आरक्षित निर्वाचन क्षेत्रों का जनसंख्या के आधार पर निर्धारण करना।",
                },
              ],
            },
            {
              _key: "blk-pr-b5",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **5. संतुलित लोकतंत्र:** देश और राज्यों में लोकतांत्रिक प्रतिनिधित्व को अधिक संतुलित एवं सहभागी बनाना।",
                },
              ],
            },
            {
              _key: "blk-pr-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "संविधान (132वाँ संशोधन) विधेयक, 2026 के 6 प्रमुख प्रावधान",
                },
              ],
            },
            {
              _key: "blk-pr-p1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1. लोकसभा की अधिकतम सीमा में वृद्धि (550 से 850):** विधेयक में लोकसभा की अधिकतम संवैधानिक सदस्य संख्या 550 से बढ़ाकर **850** करने का प्रस्ताव है (राज्यों से अधिकतम **815** और केंद्रशासित प्रदेशों से अधिकतम **35** सदस्य)। वर्तमान निर्वाचित संख्या **543** में 50% वृद्धि होने पर यह लगभग **824** तक पहुँच सकती है। (850 अधिकतम सीमा है, तत्काल निर्धारित संख्या नहीं)।",
                },
              ],
            },
            {
              _key: "blk-pr-p2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **2. राज्य विधानसभाओं की सदस्य संख्या में वृद्धि:** राज्य विधानसभाओं की अधिकतम सीमा **500 से बढ़ाकर 650** करने तथा प्रत्येक राज्य/केंद्रशासित प्रदेश की विधानसभा में वर्तमान सीटों में **50 प्रतिशत वृद्धि** का प्रस्ताव है।",
                },
              ],
            },
            {
              _key: "blk-pr-p3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **3. प्रत्येक राज्य की लोकसभा सीटों में 50% वृद्धि:** राज्यों के बीच सीटों के मौजूदा सापेक्ष अनुपात (Relative Share) को बनाए रखते हुए प्रत्येक राज्य की लोकसभा सीटों में 50% की वृद्धि की जाएगी।",
                },
              ],
            },
            {
              _key: "blk-pr-p4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **4. वर्ष 2051 तक अंतर-राज्यीय अनुपात की सुरक्षा:** विधेयक में राज्यों के बीच लोकसभा सीटों के वर्तमान सापेक्ष अनुपात को **वर्ष 2051 तक** यथावत बनाए रखने का प्रस्ताव है, ताकि जनसंख्या नियंत्रण में बेहतर प्रदर्शन करने वाले दक्षिणी व अन्य राज्यों का राजनीतिक हिस्सा प्रभावित न हो।",
                },
              ],
            },
            {
              _key: "blk-pr-p5",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **5. 33% महिला आरक्षण का क्रियान्वयन:** **106वें संविधान संशोधन अधिनियम, 2023 (नारी शक्ति वंदन अधिनियम)** के तहत लोकसभा और विधानसभाओं में महिलाओं के लिए **33 प्रतिशत (एक-तिहाई) आरक्षण** को पहली परिसीमन प्रक्रिया के बाद लागू किया जाएगा। आरक्षित सीटों का आवंटन **चक्रानुक्रम (Rotation)** से होगा और इसकी प्रारंभिक अवधि **15 वर्ष** निर्धारित है।",
                },
              ],
            },
            {
              _key: "blk-pr-p6",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **6. परिसीमन आयोग का गठन:** **परिसीमन (द्वितीय) विधेयक, 2026** के अंतर्गत एक उच्चस्तरीय **परिसीमन आयोग** गठित होगा, जो लोकसभा व विधानसभा निर्वाचन क्षेत्रों की सीमाओं, SC/ST सीटों और महिलाओं के लिए आरक्षित सीटों का निर्धारण करेगा।",
                },
              ],
            },
          ],
          bodyEn: [
            {
              _key: "blk-en-pr-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "What is Delimitation & Its 5 Core Objectives",
                },
              ],
            },
            {
              _key: "blk-en-pr-1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "**Delimitation** is the constitutional exercise of redrawing electoral constituency boundaries and recalibrating seat counts as populations evolve, ensuring fair representation:",
                },
              ],
            },
            {
              _key: "blk-en-pr-b1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1. Equal Representation:** Ensure proportional political representation aligned with demographic shifts.",
                },
              ],
            },
            {
              _key: "blk-en-pr-b2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **2. Reducing Disparity:** Minimize voter-count imbalances across constituencies.",
                },
              ],
            },
            {
              _key: "blk-en-pr-b3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **3. Boundary Rationalization:** Realign geographical and administrative boundaries scientifically.",
                },
              ],
            },
            {
              _key: "blk-en-pr-b4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **4. SC/ST Reservations:** Re-determine seats reserved for Scheduled Castes (SC) and Scheduled Tribes (ST).",
                },
              ],
            },
            {
              _key: "blk-en-pr-b5",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **5. Balanced Democracy:** Strengthen equitable democratic participation nationwide.",
                },
              ],
            },
            {
              _key: "blk-en-pr-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "6 Key Provisions of the Constitution (132nd Amendment) Bill, 2026",
                },
              ],
            },
            {
              _key: "blk-en-pr-p1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1. Raising Lok Sabha Ceiling (550 to 850):** Proposes raising maximum Lok Sabha strength to **850** (up to **815** from States and **35** from UTs). A 50% expansion over the current 543 elected seats projects roughly **824 seats**.",
                },
              ],
            },
            {
              _key: "blk-en-pr-p2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **2. Expanding State Assemblies:** Increases maximum State Legislative Assembly ceiling from **500 to 650** with a uniform 50% seat expansion.",
                },
              ],
            },
            {
              _key: "blk-en-pr-p3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **3. Uniform 50% Increase per State:** Expands each state's existing Lok Sabha seat tally by 50% while preserving inter-state relative ratios.",
                },
              ],
            },
            {
              _key: "blk-en-pr-p4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **4. Preserving Inter-State Ratio Until 2051:** Safeguards the current relative distribution of Lok Sabha seats among states **until 2051**, addressing federal concerns of population-stabilized states.",
                },
              ],
            },
            {
              _key: "blk-en-pr-p5",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **5. Operationalizing 33% Women's Reservation:** Implements the **106th Amendment Act, 2023 (Nari Shakti Vandan Adhiniyam)** following the first delimitation, featuring **rotational allocation** for a **15-year** period.",
                },
              ],
            },
            {
              _key: "blk-en-pr-p6",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **6. Delimitation Commission Mandate:** The **Delimitation (Second) Bill, 2026** establishes a Commission to redraw boundaries and allocate SC, ST, and women's reserved constituencies.",
                },
              ],
            },
          ],
        },

        // Section 3: मध्य प्रदेश में परिसीमन का इतिहास और संभावित सीटों का पूरा गणित
        {
          _key: "sec-mp-math",
          kind: "background",
          title: "3. मध्य प्रदेश में परिसीमन का इतिहास एवं संभावित सीटों का पूरा गणित (MP Seat Calculation)",
          titleEn: "3. History of Delimitation in Madhya Pradesh & Projected Seat Math (Lok Sabha & Vidhan Sabha)",
          body: [
            {
              _key: "blk-mp-img",
              _type: "image",
              asset: {
                _type: "reference",
                _ref: vsAsset._id,
              },
              alt: "मध्य प्रदेश विधानसभा भवन भोपाल परिसीमन 2026 Madhya Pradesh Vidhan Sabha Bhopal",
              caption: "इंदिरा गांधी विधान भवन (मध्य प्रदेश विधानसभा), भोपाल — वर्तमान 230 सीटों से बढ़कर 345 सीटें होने का अनुमान",
            },
            {
              _key: "blk-mp-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "मध्य प्रदेश में परिसीमन का इतिहास (1952 से 2008 तक)",
                },
              ],
            },
            {
              _key: "blk-mp-h1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1952 का परिसीमन:** स्वतंत्रता के बाद पहली निर्वाचन व्यवस्था के अंतर्गत मध्य प्रदेश में लोकसभा और विधानसभा क्षेत्रों का निर्धारण किया गया।",
                },
              ],
            },
            {
              _key: "blk-mp-h2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1961 की जनगणना आधारित परिसीमन:** इस परिसीमन के बाद मध्य प्रदेश विधानसभा की सीटों की संख्या बढ़कर **296** हो गई।",
                },
              ],
            },
            {
              _key: "blk-mp-h3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1971 जनगणना (1977 परिसीमन):** वर्ष 1977 में हुए परिसीमन के बाद मध्य प्रदेश विधानसभा की सीटों में 24 की वृद्धि हुई और कुल सीटें **320** हो गईं।",
                },
              ],
            },
            {
              _key: "blk-mp-h4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **वर्ष 2000 (मध्य प्रदेश पुनर्गठन):** **1 नवंबर 2000** को मध्य प्रदेश से अलग होकर **छत्तीसगढ़** नया राज्य बना। इसके बाद म.प्र. विधानसभा की सीटें 320 से घटकर **230** रह गईं (तथा लोकसभा सीटें 40 से घटकर 29 रह गईं)।",
                },
              ],
            },
            {
              _key: "blk-mp-h5",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **वर्ष 2008 का परिसीमन:** 2001 की जनगणना के आधार पर 2008 में लागू परिसीमन के बाद म.प्र. विधानसभा की कुल सीटें **230** ही रहीं, हालांकि निर्वाचन क्षेत्रों की भौगोलिक सीमाओं में परिवर्तन किया गया।",
                },
              ],
            },
            {
              _key: "blk-mp-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "मध्य प्रदेश में परिसीमन के बाद कितनी बढ़ेंगी सीटें? (पूरा गणित)",
                },
              ],
            },
            {
              _key: "blk-mp-m1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1. मध्य प्रदेश की लोकसभा सीटें (29 से ~44):** वर्तमान में मध्य प्रदेश में **29** लोकसभा सीटें हैं। 50% वृद्धि का गणित: `29 + (29 × 50/100) = 43.5` — इस आधार पर मध्य प्रदेश की लोकसभा सीटें **लगभग 44** हो सकती हैं।",
                },
              ],
            },
            {
              _key: "blk-mp-m2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **2. मध्य प्रदेश की विधानसभा सीटें (230 से 345):** वर्तमान में म.प्र. विधानसभा में **230** निर्वाचित सीटें हैं। 50% वृद्धि का गणित: `230 + (230 × 50/100) = 345` — इस आधार पर विधानसभा सीटें बढ़कर **345** हो सकती हैं।",
                },
              ],
            },
            {
              _key: "blk-mp-m3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **3. मध्य प्रदेश में 33% महिला आरक्षण का गणित:** यदि विधानसभा सीटें **345** होती हैं, तो एक-तिहाई (33%) के हिसाब से **लगभग 115 विधानसभा सीटें** महिलाओं के लिए आरक्षित होंगी। इसी प्रकार यदि लोकसभा सीटें **44** होती हैं, तो **लगभग 15 लोकसभा सीटें** महिलाओं के लिए आरक्षित हो सकती हैं। *(नोट: ये प्रस्तावित 50% वृद्धि पर आधारित गणितीय अनुमान हैं, अंतिम आधिकारिक संख्या परिसीमन आयोग तय करेगा।)*",
                },
              ],
            },
            createTable(
              "tbl-mp-comparison",
              "मध्य प्रदेश: वर्तमान बनाम संभावित सीटें एवं महिला आरक्षण अनुमान",
              ["विवरण (Category)", "वर्तमान सीटें (Current)", "50% वृद्धि के बाद संभावित सीटें", "संभावित 33% महिला आरक्षित सीटें"],
              [
                ["लोकसभा सीटें (MP Lok Sabha)", "29", "लगभग 44", "लगभग 15 सीटें"],
                ["विधानसभा सीटें (MP Vidhan Sabha)", "230", "345", "लगभग 115 सीटें"],
              ]
            ),
          ],
          bodyEn: [
            {
              _key: "blk-en-mp-img",
              _type: "image",
              asset: {
                _type: "reference",
                _ref: vsAsset._id,
              },
              alt: "Madhya Pradesh Vidhan Sabha Bhopal Delimitation 2026",
              caption: "Indira Gandhi Vidhan Bhavan (MP Legislative Assembly), Bhopal — Projected to expand from 230 to 345 seats",
            },
            {
              _key: "blk-en-mp-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "History of Delimitation in Madhya Pradesh (1952–2008)",
                },
              ],
            },
            {
              _key: "blk-en-mp-h1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1952 Delimitation:** Initial post-independence demarcation of Lok Sabha and Assembly constituencies in MP.",
                },
              ],
            },
            {
              _key: "blk-en-mp-h2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1961 Census Delimitation:** Raised MP Vidhan Sabha strength to **296 seats**.",
                },
              ],
            },
            {
              _key: "blk-en-mp-h3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **1971 Census (1977 Delimitation):** Added 24 seats, taking MP Vidhan Sabha strength to **320 seats**.",
                },
              ],
            },
            {
              _key: "blk-en-mp-h4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **2000 State Reorganization:** Upon the carving out of **Chhattisgarh** on **November 1, 2000**, MP's assembly seats reduced from 320 to **230** (and Lok Sabha seats from 40 to 29).",
                },
              ],
            },
            {
              _key: "blk-en-mp-h5",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **2008 Delimitation:** Based on the 2001 Census, total MP assembly seats remained frozen at **230**, while constituency boundaries were redrawn.",
                },
              ],
            },
            {
              _key: "blk-en-mp-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "Projected Seat Expansion & Women's Reservation Math for MP",
                },
              ],
            },
            {
              _key: "blk-en-mp-m1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **MP Lok Sabha Seats (29 → ~44):** `29 + (29 × 50/100) = 43.5`, projecting **~44 Lok Sabha seats**.",
                },
              ],
            },
            {
              _key: "blk-en-mp-m2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **MP Vidhan Sabha Seats (230 → 345):** `230 + (230 × 50/100) = 345`, projecting **345 Assembly seats**.",
                },
              ],
            },
            {
              _key: "blk-en-mp-m3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **33% Women's Reservation Impact:** At 345 assembly seats, **~115 seats** would be reserved for women; at 44 Lok Sabha seats, **~15 seats** would be reserved for women. *(Note: Mathematical estimates subject to Delimitation Commission orders.)*",
                },
              ],
            },
            createTable(
              "tbl-en-mp-comparison",
              "Madhya Pradesh: Current vs Projected Seats & Women's Reservation",
              ["Category", "Current Seats", "Projected Seats (+50%)", "Projected 33% Women's Quota"],
              [
                ["MP Lok Sabha Seats", "29", "~44", "~15 Seats"],
                ["MP Vidhan Sabha Seats", "230", "345", "~115 Seats"],
              ]
            ),
          ],
        },

        // Section 4: संवैधानिक आधार, परिसीमन आयोग, जनगणना व प्रमुख संशोधन
        {
          _key: "sec-constitution-commissions",
          kind: "reforms",
          title: "4. परिसीमन का संवैधानिक आधार, परिसीमन आयोग (1952–2002) व प्रमुख संशोधन",
          titleEn: "4. Constitutional Basis, Delimitation Commissions (1952–2002), Census Role & Key Amendments",
          body: [
            {
              _key: "blk-cc-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "भारत में परिसीमन से जुड़े प्रमुख संवैधानिक अनुच्छेद",
                },
              ],
            },
            createTable(
              "tbl-articles",
              "भारतीय संविधान में परिसीमन एवं निर्वाचन से संबंधित प्रमुख अनुच्छेद",
              ["अनुच्छेद (Article)", "संबंधित संवैधानिक विषय (Subject Matter)"],
              [
                ["अनुच्छेद 81", "लोकसभा की संरचना और अधिकतम सदस्य संख्या"],
                ["अनुच्छेद 82", "प्रत्येक जनगणना के बाद लोकसभा सीटों का पुनर्समायोजन (परिसीमन)"],
                ["अनुच्छेद 170", "राज्य विधानसभाओं की संरचना एवं सदस्य संख्या"],
                ["अनुच्छेद 327", "निर्वाचन संबंधी कानून बनाने की संसद की शक्ति"],
                ["अनुच्छेद 329", "निर्वाचन व परिसीमन संबंधी मामलों में न्यायालयों के हस्तक्षेप पर प्रतिबंध"],
                ["अनुच्छेद 334A", "महिलाओं के 33% आरक्षण के क्रियान्वयन और 15 वर्षीय अवधि का प्रावधान"],
                ["अनुच्छेद 368", "संविधान संशोधन की प्रक्रिया (अधिक जानकारी: संविधान दिवस 2026 लेख)"],
              ]
            ),
            {
              _key: "blk-cc-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "भारत में अब तक गठित 4 परिसीमन आयोग (1952–2002)",
                },
              ],
            },
            createTable(
              "tbl-commissions",
              "भारत के पूर्व परिसीमन आयोगों का ऐतिहासिक विवरण",
              ["परिसीमन आयोग (Commission)", "गठन वर्ष (Year)", "आधार जनगणना (Base Census)"],
              [
                ["प्रथम परिसीमन आयोग", "1952", "1951 जनगणना"],
                ["द्वितीय परिसीमन आयोग", "1963", "1961 जनगणना"],
                ["तृतीय परिसीमन आयोग", "1973", "1971 जनगणना"],
                ["चतुर्थ परिसीमन आयोग (न्यायमूर्ति कुलदीप सिंह)", "2002 (आदेश 2008 में लागू)", "2001 जनगणना"],
              ]
            ),
            {
              _key: "blk-cc-h3-3",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "परिसीमन से जुड़े 4 प्रमुख संविधान संशोधन एवं जनगणना तथ्य",
                },
              ],
            },
            {
              _key: "blk-cc-a1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **42वाँ संविधान संशोधन अधिनियम, 1976:** जनसंख्या नियंत्रण को प्रोत्साहित करने हेतु वर्ष 2000 तक लोकसभा एवं विधानसभा सीटों के पुनर्समायोजन पर रोक लगाई गई।",
                },
              ],
            },
            {
              _key: "blk-cc-a2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **84वाँ संविधान संशोधन अधिनियम, 2001:** सीटों के पुनर्समायोजन पर रोक को वर्ष **2026 के बाद होने वाली पहली जनगणना** के आंकड़े प्रकाशित होने तक बढ़ाया गया।",
                },
              ],
            },
            {
              _key: "blk-cc-a3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **87वाँ संविधान संशोधन अधिनियम, 2003:** निर्वाचन क्षेत्रों के आंतरिक पुनर्निर्धारण का आधार **2001 की जनगणना** किया गया (जबकि कुल सीटों की संख्या 1971 की जनगणना पर ही आधारित रही)।",
                },
              ],
            },
            {
              _key: "blk-cc-a4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **106वाँ संविधान संशोधन अधिनियम, 2023 (नारी शक्ति वंदन अधिनियम):** लोकसभा व राज्य विधानसभाओं में महिलाओं के लिए 33% आरक्षण का प्रावधान (अनुच्छेद 334A)।",
                },
              ],
            },
            {
              _key: "blk-cc-cen",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **भारत में जनगणना (Census) के मुख्य तथ्य:** पहला प्रयास **1872** (लॉर्ड मेयो); पहली नियमित समकालिक जनगणना **1881** (लॉर्ड रिपन); स्वतंत्र भारत की पहली जनगणना **1951**; अंतिम पूर्ण जनगणना **2011**; और अगली जनगणना प्रक्रिया **2027**।",
                },
              ],
            },
          ],
          bodyEn: [
            {
              _key: "blk-en-cc-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "Constitutional Articles Governing Delimitation",
                },
              ],
            },
            createTable(
              "tbl-en-articles",
              "Key Constitutional Articles Related to Delimitation & Elections",
              ["Article", "Constitutional Subject"],
              [
                ["Article 81", "Composition and maximum strength of the Lok Sabha"],
                ["Article 82", "Readjustment of Lok Sabha constituencies after each Census"],
                ["Article 170", "Composition and strength of State Legislative Assemblies"],
                ["Article 327", "Power of Parliament to make laws with respect to elections"],
                ["Article 329", "Bar to interference by courts in electoral and delimitation matters"],
                ["Article 334A", "Implementation and 15-year duration of 33% women's reservation"],
                ["Article 368", "Power and procedure to amend the Constitution"],
              ]
            ),
            {
              _key: "blk-en-cc-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "History of Delimitation Commissions in India (1952–2002)",
                },
              ],
            },
            createTable(
              "tbl-en-commissions",
              "Four Delimitation Commissions Constituted in India",
              ["Commission", "Year Constituted", "Base Census"],
              [
                ["First Delimitation Commission", "1952", "1951 Census"],
                ["Second Delimitation Commission", "1963", "1961 Census"],
                ["Third Delimitation Commission", "1973", "1971 Census"],
                ["Fourth Delimitation Commission", "2002 (Implemented 2008)", "2001 Census"],
              ]
            ),
            {
              _key: "blk-en-cc-h3-3",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "4 Landmark Amendments & Census Milestones",
                },
              ],
            },
            {
              _key: "blk-en-cc-a1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **42nd Amendment Act, 1976:** Froze seat readjustment until 2000 to incentivize family planning and population stabilization.",
                },
              ],
            },
            {
              _key: "blk-en-cc-a2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **84th Amendment Act, 2001:** Extended the freeze on total seats until the first census taken after **2026**.",
                },
              ],
            },
            {
              _key: "blk-en-cc-a3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **87th Amendment Act, 2003:** Shifted internal constituency boundary rationalization to the **2001 Census** while keeping state seat shares tied to 1971.",
                },
              ],
            },
            {
              _key: "blk-en-cc-a4",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **106th Amendment Act, 2023 (Nari Shakti Vandan Adhiniyam):** Mandated 33% reservation for women in Lok Sabha and State Assemblies under Article 334A.",
                },
              ],
            },
            {
              _key: "blk-en-cc-cen",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **Key Census Milestones:** First attempt in **1872**; first synchronous census in **1881**; first independent India census in **1951**; last completed census in **2011**; next census cycle in **2027**.",
                },
              ],
            },
          ],
        },

        // Section 5: प्रमुख मुद्दे, चुनौतियाँ एवं MPPSC परीक्षा स्मरणीय तथ्य
        {
          _key: "sec-challenges-mppsc",
          kind: "keyHighlights",
          title: "5. प्रमुख मुद्दे, चुनौतियाँ एवं MPPSC परीक्षा हेतु महत्वपूर्ण तथ्य (Challenges & Quick Revision)",
          titleEn: "5. Federal Issues, Challenges & High-Yield Revision Facts for MPPSC & UPSC",
          body: [
            {
              _key: "blk-ch-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "परिसीमन विधेयक 2026 से जुड़े प्रमुख मुद्दे एवं चुनौतियाँ",
                },
              ],
            },
            {
              _key: "blk-ch-1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **राज्यों के बीच संघीय संतुलन:** जनसंख्या वृद्धि दर अलग-अलग होने के कारण 2051 तक मौजूदा अनुपात बनाए रखने का प्रावधान संघीय ढांचे के संतुलन के लिए अहम है।",
                },
              ],
            },
            {
              _key: "blk-ch-2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **जनसंख्या नियंत्रण बनाम प्रतिनिधित्व:** जिन राज्यों ने जनसंख्या नियंत्रण में सफलता पाई, उनके राजनीतिक प्रतिनिधित्व पर प्रतिकूल प्रभाव न पड़े, इस पर विशेष ध्यान दिया गया है।",
                },
              ],
            },
            {
              _key: "blk-ch-3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **निर्वाचन क्षेत्रों का पुनर्निर्धारण व पारदर्शिता:** नई सीमाओं के निर्धारण में भौगोलिक, प्रशासनिक और संवैधानिक मानदंडों के बीच पारदर्शी संतुलन बनाए रखना परिसीमन आयोग की मुख्य चुनौती होगी।",
                },
              ],
            },
            {
              _key: "blk-ch-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "MPPSC एवं UPSC के लिए महत्वपूर्ण त्वरित तथ्य (Quick Revision)",
                },
              ],
            },
            {
              _key: "blk-ch-r1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **मध्य प्रदेश की वर्तमान सीटें:** लोकसभा – **29** | विधानसभा – **230** (1 नवंबर 2000 को छत्तीसगढ़ पुनर्गठन तथा 2008 परिसीमन के पश्चात भी 230)।",
                },
              ],
            },
            {
              _key: "blk-ch-r2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **50% वृद्धि के बाद संभावित एमपी सीटें:** लोकसभा – **लगभग 44** (लगभग 15 महिला आरक्षित) | विधानसभा – **345** (लगभग 115 महिला आरक्षित)।",
                },
              ],
            },
            {
              _key: "blk-ch-r3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **परीक्षा इंटरलिंकिंग:** MPPSC Prelims Unit 5 व Mains Paper 2 की संपूर्ण तैयारी के लिए [संविधान दिवस 2026 व प्रस्तावना](/current-affairs/constitution-day-2026-history-theme-preamble), [पश्चिम बंगाल नाम परिवर्तन व अनुच्छेद 3](/current-affairs/west-bengal-name-change-paschim-banga-2026), [MPPSC Prelims Syllabus 2026](/mppsc/prelims-syllabus), [MPPSC Mains Syllabus 2026](/mppsc/mains-syllabus) तथा [सामान्य अध्ययन नोट्स](/general-awareness) अवश्य देखें।",
                },
              ],
            },
          ],
          bodyEn: [
            {
              _key: "blk-en-ch-h3-1",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "Key Federal Challenges & Policy Debates",
                },
              ],
            },
            {
              _key: "blk-en-ch-1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **Inter-State Federal Balance:** Freezing relative Lok Sabha ratios until 2051 protects federal equilibrium amidst uneven demographic growth rates.",
                },
              ],
            },
            {
              _key: "blk-en-ch-2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **Population Stabilization Fairness:** Prevents states with strong family-planning track records from losing political weight in Parliament.",
                },
              ],
            },
            {
              _key: "blk-en-ch-3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **Transparency in Redrawing Boundaries:** The Delimitation Commission must balance population, geography, and administrative coherence transparently.",
                },
              ],
            },
            {
              _key: "blk-en-ch-h3-2",
              _type: "block",
              style: "h3",
              children: [
                {
                  _type: "span",
                  text: "High-Yield Revision Points for MPPSC & UPSC",
                },
              ],
            },
            {
              _key: "blk-en-ch-r1",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **MP Current Tally:** Lok Sabha – **29** | Vidhan Sabha – **230** (post-Chhattisgarh bifurcation on Nov 1, 2000 & 2008 Delimitation).",
                },
              ],
            },
            {
              _key: "blk-en-ch-r2",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **MP Projected Tally (+50%):** Lok Sabha – **~44** (~15 women's quota) | Vidhan Sabha – **345** (~115 women's quota).",
                },
              ],
            },
            {
              _key: "blk-en-ch-r3",
              _type: "block",
              style: "normal",
              children: [
                {
                  _type: "span",
                  text: "• **Related Exam Resources:** Read [Constitution Day 2026 & Preamble](/en/current-affairs/constitution-day-2026-history-theme-preamble), [Article 3 & State Renaming](/en/current-affairs/west-bengal-name-change-paschim-banga-2026), [MPPSC Prelims Syllabus 2026](/en/mppsc/prelims-syllabus), and [MPPSC Mains Syllabus 2026](/en/mppsc/mains-syllabus).",
                },
              ],
            },
          ],
        },
      ],

      // 10 Collapsible FAQs
      faqs: [
        {
          question: "परिसीमन क्या है?",
          questionEn: "What is Delimitation?",
          answer: "परिसीमन वह संवैधानिक प्रक्रिया है जिसके अंतर्गत जनसंख्या और कानूनी प्रावधानों के आधार पर लोकसभा तथा राज्य विधानसभा निर्वाचन क्षेत्रों की सीमाओं और सीटों का पुनर्निर्धारण किया जाता है।",
          answerEn: "Delimitation is the constitutional process of redrawing the boundaries and recalculating seat numbers of Lok Sabha and State Assembly constituencies based on population and statutory rules."
        },
        {
          question: "परिसीमन विधेयक 2026 (संविधान 132वाँ संशोधन विधेयक) का मुख्य उद्देश्य क्या है?",
          questionEn: "What is the main objective of the Delimitation Bill 2026 (132nd Amendment Bill)?",
          answer: "इसका मुख्य उद्देश्य लोकसभा और राज्य विधानसभाओं की सीटों में 50 प्रतिशत तक वृद्धि, निर्वाचन क्षेत्रों का पुनर्निर्धारण और महिलाओं के लिए 33 प्रतिशत आरक्षण के क्रियान्वयन का रास्ता तैयार करना है।",
          answerEn: "Its primary goal is to expand Lok Sabha and State Assembly seats by 50%, enable constituency boundary redrawing, and pave the way to implement 33% reservation for women."
        },
        {
          question: "मध्य प्रदेश में वर्तमान में कितनी लोकसभा सीटें हैं?",
          questionEn: "How many Lok Sabha seats does Madhya Pradesh currently have?",
          answer: "मध्य प्रदेश में वर्तमान में लोकसभा की 29 सीटें हैं।",
          answerEn: "Madhya Pradesh currently has 29 Lok Sabha seats."
        },
        {
          question: "मध्य प्रदेश विधानसभा में वर्तमान में कितनी सीटें हैं?",
          questionEn: "How many Vidhan Sabha seats does Madhya Pradesh currently have?",
          answer: "मध्य प्रदेश विधानसभा में वर्तमान में 230 निर्वाचित सीटें हैं।",
          answerEn: "Madhya Pradesh Legislative Assembly currently has 230 elected seats."
        },
        {
          question: "परिसीमन के बाद मध्य प्रदेश में कितनी विधानसभा सीटें हो सकती हैं?",
          questionEn: "How many Vidhan Sabha seats could Madhya Pradesh have after delimitation?",
          answer: "प्रस्तावित 50 प्रतिशत वृद्धि के गणितीय आधार पर विधानसभा सीटें 230 से बढ़कर 345 हो सकती हैं। अंतिम संख्या आधिकारिक परिसीमन आयोग के बाद ही निर्धारित होगी।",
          answerEn: "Based on the proposed 50% expansion formula, Vidhan Sabha seats could rise from 230 to 345, subject to the final Delimitation Commission notification."
        },
        {
          question: "परिसीमन के बाद मध्य प्रदेश में लोकसभा सीटें कितनी हो सकती हैं?",
          questionEn: "How many Lok Sabha seats could Madhya Pradesh get after delimitation?",
          answer: "वर्तमान 29 लोकसभा सीटों में 50 प्रतिशत वृद्धि के गणितीय आधार पर संख्या लगभग 44 हो सकती है। अंतिम संख्या परिसीमन आयोग निर्धारित करेगा।",
          answerEn: "Applying a 50% increase to the current 29 Lok Sabha seats projects approximately 44 seats, subject to final determination by the Delimitation Commission."
        },
        {
          question: "महिला आरक्षण कितने प्रतिशत है और यह किस संशोधन से जुड़ा है?",
          questionEn: "What percentage is women's reservation and which amendment introduced it?",
          answer: "106वें संविधान संशोधन अधिनियम, 2023 (नारी शक्ति वंदन अधिनियम) के अनुसार लोकसभा और राज्य विधानसभाओं में महिलाओं के लिए एक-तिहाई अर्थात 33 प्रतिशत आरक्षण का प्रावधान है।",
          answerEn: "Under the 106th Constitutional Amendment Act, 2023 (Nari Shakti Vandan Adhiniyam), one-third (33%) of seats in the Lok Sabha and State Assemblies are reserved for women."
        },
        {
          question: "परिसीमन से संबंधित प्रमुख संवैधानिक अनुच्छेद कौन-से हैं?",
          questionEn: "Which key Constitutional Articles govern delimitation?",
          answer: "अनुच्छेद 81, 82, 170, 327, 329 और 368 परिसीमन तथा निर्वाचन व्यवस्था से जुड़े प्रमुख अनुच्छेद हैं। महिला आरक्षण के लिए अनुच्छेद 334A संबंधित है।",
          answerEn: "Articles 81, 82, 170, 327, 329, and 368 govern delimitation and electoral structure, while Article 334A governs women's reservation."
        },
        {
          question: "भारत में अंतिम परिसीमन आयोग का गठन कब हुआ था?",
          questionEn: "When was the last Delimitation Commission constituted in India?",
          answer: "भारत में चौथे परिसीमन आयोग का गठन वर्ष 2002 में हुआ था (2001 जनगणना के आधार पर), जिसके आदेश वर्ष 2008 में लागू किए गए।",
          answerEn: "India's fourth Delimitation Commission was constituted in 2002 (based on the 2001 Census), and its orders took effect in 2008."
        },
        {
          question: "क्या परिसीमन विधेयक 2026 कानून बन चुका है?",
          questionEn: "Has the Delimitation Bill 2026 become a law yet?",
          answer: "विधेयक को संसद के दोनों सदनों से विशेष बहुमत से पारित होने के बाद कम से कम आधे राज्यों की विधानसभाओं के अनुमोदन और राष्ट्रपति की स्वीकृति की संवैधानिक प्रक्रिया से गुजरना आवश्यक है।",
          answerEn: "After passage by both Houses of Parliament under Article 368, the Constitution Amendment Bill requires ratification by at least half of the State Legislatures and Presidential assent before becoming law."
        }
      ],

      // Exactly 8 High-Quality MCQs
      mcqs: [
        {
          question: "मध्य प्रदेश से छत्तीसगढ़ राज्य का गठन कब हुआ था (जिसके बाद म.प्र. विधानसभा की सीटें 320 से घटकर 230 रह गईं)?",
          questionEn: "When was Chhattisgarh carved out of Madhya Pradesh (reducing MP Vidhan Sabha seats from 320 to 230)?",
          options: [
            "1 नवंबर 1998",
            "1 नवंबर 2000",
            "15 नवंबर 2000",
            "1 जनवरी 2001"
          ],
          correctIndex: 1,
          explanation: "1 नवंबर 2000 को मध्य प्रदेश पुनर्गठन अधिनियम के तहत छत्तीसगढ़ राज्य का गठन हुआ, जिसके बाद मध्य प्रदेश विधानसभा की सीटें 320 से घटकर 230 और लोकसभा सीटें 40 से घटकर 29 रह गईं।",
          explanationEn: "Chhattisgarh was formed on November 1, 2000, reducing MP Vidhan Sabha seats from 320 to 230 and Lok Sabha seats from 40 to 29."
        },
        {
          question: "भारतीय संविधान का कौन-सा अनुच्छेद राज्य विधानसभाओं की संरचना से संबंधित है?",
          questionEn: "Which Article of the Indian Constitution relates to the composition of State Legislative Assemblies?",
          options: [
            "अनुच्छेद 81",
            "अनुच्छेद 82",
            "अनुच्छेद 170",
            "अनुच्छेद 368"
          ],
          correctIndex: 2,
          explanation: "अनुच्छेद 170 राज्य विधानसभाओं की संरचना और सदस्य संख्या (अधिकतम 500 व न्यूनतम 60) से संबंधित है। अनुच्छेद 81 लोकसभा की संरचना से संबंधित है।",
          explanationEn: "Article 170 governs the composition and strength of State Legislative Assemblies, whereas Article 81 governs the Lok Sabha."
        },
        {
          question: "नारी शक्ति वंदन अधिनियम (महिलाओं के लिए 33% आरक्षण) किस संविधान संशोधन से संबंधित है?",
          questionEn: "Nari Shakti Vandan Adhiniyam (33% Women's Reservation) corresponds to which Constitutional Amendment?",
          options: [
            "103वाँ संविधान संशोधन",
            "104वाँ संविधान संशोधन",
            "105वाँ संविधान संशोधन",
            "106वाँ संविधान संशोधन"
          ],
          correctIndex: 3,
          explanation: "106वाँ संविधान संशोधन अधिनियम, 2023 (नारी शक्ति वंदन अधिनियम) लोकसभा और राज्य विधानसभाओं में महिलाओं के लिए 33% आरक्षण का प्रावधान करता है (अनुच्छेद 334A)।",
          explanationEn: "The 106th Constitutional Amendment Act, 2023 (Nari Shakti Vandan Adhiniyam) provides 33% reservation for women in Lok Sabha and State Assemblies."
        },
        {
          question: "संविधान (132वाँ संशोधन) विधेयक, 2026 में लोकसभा की अधिकतम सदस्य संख्या 550 से बढ़ाकर कितनी करने का प्रस्ताव है?",
          questionEn: "What is the proposed maximum strength ceiling of the Lok Sabha in the Constitution (132nd Amendment) Bill, 2026?",
          options: [
            "750 सदस्य",
            "800 सदस्य",
            "850 सदस्य",
            "900 सदस्य"
          ],
          correctIndex: 2,
          explanation: "संविधान (132वाँ संशोधन) विधेयक, 2026 में लोकसभा की अधिकतम संवैधानिक सीमा 550 से बढ़ाकर 850 (राज्यों से अधिकतम 815 + केंद्रशासित प्रदेशों से अधिकतम 35) करने का प्रस्ताव है।",
          explanationEn: "The Constitution (132nd Amendment) Bill, 2026 proposes raising the maximum Lok Sabha strength ceiling from 550 to 850 (up to 815 from States and 35 from UTs)."
        },
        {
          question: "संविधान (132वाँ संशोधन) विधेयक, 2026 के तहत राज्यों के बीच लोकसभा सीटों के वर्तमान सापेक्ष अनुपात को किस वर्ष तक बनाए रखने का प्रस्ताव है?",
          questionEn: "Until which year does the Constitution (132nd Amendment) Bill, 2026 propose to preserve the existing inter-state ratio of Lok Sabha seats?",
          options: [
            "वर्ष 2031 तक",
            "वर्ष 2041 तक",
            "वर्ष 2051 तक",
            "वर्ष 2071 तक"
          ],
          correctIndex: 2,
          explanation: "विधेयक में राज्यों के बीच लोकसभा सीटों के वर्तमान सापेक्ष अनुपात को वर्ष 2051 तक बनाए रखने का प्रस्ताव है, ताकि जनसंख्या नियंत्रण वाले राज्यों का राजनीतिक हिस्सा सुरक्षित रहे।",
          explanationEn: "The Bill proposes maintaining the existing relative share of Lok Sabha seats among States until 2051."
        },
        {
          question: "प्रस्तावित 50% सीट वृद्धि के आधार पर मध्य प्रदेश की विधानसभा सीटें 230 से बढ़कर संभावित रूप से कितनी हो सकती हैं?",
          questionEn: "Based on the proposed 50% seat expansion, Madhya Pradesh's Vidhan Sabha seats could potentially increase from 230 to how many?",
          options: [
            "296 सीटें",
            "320 सीटें",
            "345 सीटें",
            "360 सीटें"
          ],
          correctIndex: 2,
          explanation: "230 सीटों में 50 प्रतिशत वृद्धि करने पर (230 + 115 = 345) मध्य प्रदेश विधानसभा की संभावित सीटें 345 हो सकती हैं, जिसमें से लगभग 115 सीटें 33% महिला आरक्षण के अंतर्गत आ सकती हैं।",
          explanationEn: "Applying a 50% increase to 230 seats (230 + 115 = 345) projects 345 Vidhan Sabha seats in Madhya Pradesh."
        },
        {
          question: "भारत में अब तक कुल कितने परिसीमन आयोगों का गठन किया जा चुका है तथा अंतिम परिसीमन आयोग किस वर्ष गठित हुआ था?",
          questionEn: "How many Delimitation Commissions have been constituted in India so far, and when was the last one formed?",
          options: [
            "तीन आयोग — अंतिम 1973 में",
            "चार आयोग — अंतिम 2002 में",
            "पाँच आयोग — अंतिम 2011 में",
            "दो आयोग — अंतिम 1963 में"
          ],
          correctIndex: 1,
          explanation: "भारत में अब तक चार परिसीमन आयोग (1952, 1963, 1973 और 2002) गठित किए जा चुके हैं। चौथे आयोग का गठन 2002 में हुआ जिसके आदेश 2008 में लागू हुए।",
          explanationEn: "Four Delimitation Commissions have been formed in India (1952, 1963, 1973, and 2002). The fourth was constituted in 2002 and implemented in 2008."
        },
        {
          question: "किस संविधान संशोधन द्वारा लोकसभा और विधानसभा सीटों के पुनर्समायोजन पर लगी रोक को वर्ष 2026 के बाद की पहली जनगणना तक बढ़ाया गया था?",
          questionEn: "Which Constitutional Amendment extended the freeze on readjustment of Lok Sabha and Assembly seats until the first census after 2026?",
          options: [
            "42वाँ संविधान संशोधन अधिनियम, 1976",
            "84वाँ संविधान संशोधन अधिनियम, 2001",
            "87वाँ संविधान संशोधन अधिनियम, 2003",
            "91वाँ संविधान संशोधन अधिनियम, 2003"
          ],
          correctIndex: 1,
          explanation: "84वें संविधान संशोधन अधिनियम, 2001 द्वारा सीटों की कुल संख्या के पुनर्समायोजन पर रोक को वर्ष 2026 के बाद होने वाली पहली जनगणना के आंकड़े प्रकाशित होने तक बढ़ाया गया था।",
          explanationEn: "The 84th Constitutional Amendment Act, 2001 extended the freeze on total seat readjustment until the first census taken after 2026."
        }
      ]
    };

    await client.createOrReplace({
      _id: docId,
      ...articlePayload,
    });

    console.log(`✅ Successfully published ${docId} to Sanity CMS!`);
  }

  // 3. Bi-Directional Backlink Patch: Update 'ca-constitution-day-2026' nextArticle
  console.log("🔗 Updating bi-directional reciprocal backlink on 'ca-constitution-day-2026'...");
  try {
    await client
      .patch("ca-constitution-day-2026")
      .set({
        nextArticle: {
          _type: "reference",
          _ref: "ca-delimitation-bill-2026-mp-seats",
        },
      })
      .commit();
    console.log("✅ Successfully linked 'ca-constitution-day-2026' -> 'ca-delimitation-bill-2026-mp-seats'!");
  } catch (err) {
    console.warn("⚠️ Warning updating reciprocal backlink:", err);
  }

  console.log("🎉 All documents uploaded, synced to Sanity CMS, and interlinked successfully!");
}

main().catch((err) => {
  console.error("❌ Error uploading article:", err);
  process.exit(1);
});
