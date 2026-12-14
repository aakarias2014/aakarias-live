import { createClient } from "@sanity/client";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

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

function sanitizeText(str: string): string {
  if (!str) return "";
  return str
    .replace(/[\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u2000-\u200A]/g, "")
    .trim();
}

function p(key: string, text: string, style: "normal" | "h3" | "blockquote" = "normal") {
  return {
    _key: key,
    _type: "block",
    style,
    children: [{ _key: `${key}-c`, _type: "span", text: sanitizeText(text) }],
  };
}

function createTable(key: string, caption: string, headers: string[], rows: string[][]): any {
  return {
    _key: key,
    _type: "table",
    table: {
      caption: sanitizeText(caption),
      headers: headers.map(sanitizeText),
      rows: rows.map((r) => r.map(sanitizeText)),
    },
  };
}

function createImage(key: string, assetId: string, alt: string, caption: string) {
  return {
    _key: key,
    _type: "image",
    asset: { _type: "reference", _ref: assetId },
    alt: sanitizeText(alt),
    caption: sanitizeText(caption),
  };
}

async function main() {
  console.log("🚀 Starting upload for '107th Constitutional Amendment Act 2026'...");

  const imagePaths = {
    cover: path.resolve(process.cwd(), "public/images/blog/107th-constitutional-amendment-act-2026.jpg"),
    mpMap: path.resolve(process.cwd(), "public/images/blog/delimitation-commission-india-mp-2026.jpg"),
    parliament: path.resolve(process.cwd(), "public/images/blog/women-reservation-parliament-india-2026.jpg"),
  };

  for (const [k, filePath] of Object.entries(imagePaths)) {
    if (!fs.existsSync(filePath)) {
      console.error(`❌ Missing image (${k}): ${filePath}`);
      process.exit(1);
    }
  }

  console.log("📸 Uploading images to Sanity...");
  const coverAsset = await client.assets.upload("image", fs.createReadStream(imagePaths.cover), {
    filename: "107th-constitutional-amendment-act-2026.jpg",
    contentType: "image/jpeg",
  });
  const mpMapAsset = await client.assets.upload("image", fs.createReadStream(imagePaths.mpMap), {
    filename: "delimitation-commission-india-mp-2026.jpg",
    contentType: "image/jpeg",
  });
  const parliamentAsset = await client.assets.upload("image", fs.createReadStream(imagePaths.parliament), {
    filename: "women-reservation-parliament-india-2026.jpg",
    contentType: "image/jpeg",
  });
  console.log("✔ Uploaded 3 image assets:", coverAsset._id, mpMapAsset._id, parliamentAsset._id);

  const docSlug = "107th-constitutional-amendment-act-2026-delimitation-women-reservation";
  const publishedAt = "2026-12-14T13:30:00Z";

  const targetDocIds = [
    { docId: "ca-107th-amendment-act-2026", type: "currentAffairs", nextRef: "ca-delimitation-bill-2026-mp-seats" },
    { docId: "gk-107th-amendment-act-2026", type: "staticGk", nextRef: "gk-delimitation-bill-2026-mp-seats" },
  ];

  const basePayload = {
    title: sanitizeText(
      "107वां संविधान संशोधन अधिनियम 2026: महिला आरक्षण, परिसीमन और लोकसभा-विधानसभा की सीटों में 50% वृद्धि की पूरी जानकारी | MPPSC & UPSC"
    ),
    titleEn: sanitizeText(
      "107th Constitutional Amendment Act 2026: Women's Reservation, Delimitation & 50% Seat Increase in Lok Sabha & Vidhan Sabha | MPPSC & UPSC"
    ),
    slug: { _type: "slug", current: docSlug },
    publishedAt,
    date: "2026-12-14",
    ca_date: "2026-12-14",
    readingTime: 16,
    category: { _type: "reference", _ref: "cat-polity" },
    author: { _type: "reference", _ref: "author-aakar-ias-team" },
    tags: [
      { _type: "reference", _ref: "tag-mppsc", _key: "t-mppsc" },
      { _type: "reference", _ref: "tag-mp-ca", _key: "t-mpca" },
      { _type: "reference", _ref: "tag-upsc", _key: "t-upsc" },
      { _type: "reference", _ref: "tag-national-affairs", _key: "t-nat" },
      { _type: "reference", _ref: "tag-prelims", _key: "t-prelims" },
      { _type: "reference", _ref: "tag-mains", _key: "t-mains" },
    ],
    syllabus: [
      "MPPSC Prelims Unit 5 (भारत एवं मध्य प्रदेश की संवैधानिक व्यवस्था / संसद, विधानसभा एवं निर्वाचन)",
      "MPPSC Mains Paper 2 Part A (भारतीय संविधान: संशोधन, परिसीमन आयोग एवं महिला आरक्षण)",
      "UPSC CSE GS Paper 2 (Parliament and State Legislatures: Structure, Delimitation, Constitutional Amendments)",
    ],
    mppscSyllabusUnit: "Unit 5",
    featuredImage: {
      _type: "image",
      asset: { _type: "reference", _ref: coverAsset._id },
      alt: "107वां संविधान संशोधन अधिनियम 2026 और महिला आरक्षण — 107th Constitutional Amendment Act 2026",
      caption:
        "संविधान (107वां संशोधन) अधिनियम, 2026: 12 दिसंबर 2026 को राष्ट्रपति की स्वीकृति, 33⅓% महिला आरक्षण एवं परिसीमन",
    },
    excerpt: sanitizeText(
      "107वां संविधान संशोधन अधिनियम 2026 क्या है? जानिए 12 दिसंबर 2026 को राष्ट्रपति की स्वीकृति, 33⅓% महिला आरक्षण, लोकसभा की 850 व विधानसभा की 650 अधिकतम सीटें, परिसीमन आयोग, मध्य प्रदेश पर प्रभाव और MPPSC परीक्षा के महत्वपूर्ण तथ्य।"
    ),
    excerptEn: sanitizeText(
      "What is the 107th Constitutional Amendment Act 2026? Learn about Presidential assent on 12 December 2026, 33⅓% Women's Reservation, 850 Lok Sabha & 650 Vidhan Sabha max seats, Delimitation Commission, Madhya Pradesh impact, and MPPSC/UPSC exam notes."
    ),
    keywords: [
      "107वां संविधान संशोधन अधिनियम 2026",
      "107th Constitutional Amendment Act 2026",
      "107th Constitutional Amendment Act 2026 in Hindi",
      "107वां संविधान संशोधन क्या है",
      "107wa samvidhan sanshodhan 2026",
      "Delimitation Act 2026",
      "परिसीमन द्वितीय अधिनियम 2026",
      "महिला आरक्षण 2026",
      "परिसीमन 2026",
      "132वां संविधान संशोधन विधेयक 2026",
      "Constitution 132nd Amendment Bill 2026",
      "लोकसभा सीटों में 50 प्रतिशत वृद्धि",
      "लोकसभा की 850 सीटें विधानसभा की 650 सीटें",
      "MPPSC Polity Current Affairs",
      "मध्य प्रदेश विधानसभा सीटें 2026",
      "नारी शक्ति वंदन अधिनियम 106वां संशोधन",
      "Delimitation Commission India",
      "Article 330A 332A 334A 81 82 170",
      "MPPSC Current Affairs 2026",
    ],
    sources: [
      {
        label: "PIB – परिसीमन और महिला आरक्षण: तीन अधिनियमों की जानकारी",
        url: "https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=161045&lang=1&reg=3",
      },
      {
        label: "PIB – 107वें संविधान संशोधन अधिनियम की स्वीकृति और राज्य अनुमोदन",
        url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2348852&lang=1&reg=1",
      },
      {
        label: "PRS India – संविधान (132वां संशोधन) विधेयक, 2026",
        url: "https://prsindia.org/billtrack/the-constitution-132nd-amendment-bill-2026",
      },
      {
        label: "PRS India – परिसीमन (द्वितीय) विधेयक, 2026",
        url: "https://prsindia.org/billtrack/the-delimitation-second-bill-2026",
      },
      {
        label: "संसद – पारित परिसीमन विधेयक, 2026 (PDF)",
        url: "https://sansad.in/getFile/UploadedFiles/BillOffice/ratification/passed-delimitation.pdf?source=rscms#page=1",
      },
    ],
    sections: [
      {
        _key: "sec-1-overview",
        kind: "whyInNews",
        title: "1. 107वां संविधान संशोधन अधिनियम 2026: परिचय एवं एक नजर में (Overview)",
        titleEn: "1. 107th Constitutional Amendment Act 2026: Overview & At a Glance",
        body: [
          p(
            "s1-p1",
            "**भारत के संवैधानिक और चुनावी इतिहास में 12 दिसंबर 2026 एक महत्वपूर्ण तारीख बन गई।** राष्ट्रपति की स्वीकृति मिलने के बाद संविधान (132वां संशोधन) विधेयक, 2026 अब **संविधान (107वां संशोधन) अधिनियम, 2026** बन गया है। इस कानून का मुख्य उद्देश्य संसद और राज्य विधानसभाओं में महिलाओं के लिए एक-तिहाई आरक्षण को प्रभावी बनाने के साथ-साथ लोकसभा एवं विधानसभा की सदस्य संख्या में 50 प्रतिशत वृद्धि और नए परिसीमन की व्यवस्था करना है।"
          ),
          p(
            "s1-p2",
            "इस संवैधानिक बदलाव के साथ परिसीमन (Delimitation) और केंद्रशासित प्रदेशों की विधानसभाओं से संबंधित दो अन्य कानून भी लागू किए गए हैं। इन बदलावों का प्रभाव भारत की चुनावी व्यवस्था, राजनीतिक प्रतिनिधित्व, महिला सशक्तिकरण और राज्यों के प्रतिनिधित्व पर पड़ेगा। इससे पहले पेश विधेयक का विस्तृत गणित आप हमारे [परिसीमन विधेयक 2026 और मध्य प्रदेश सीट विश्लेषण](/current-affairs/delimitation-bill-2026-madhya-pradesh-seats-women-reservation) लेख में पढ़ सकते हैं।"
          ),
          p(
            "s1-p3",
            "यह लेख [MPPSC Prelims सिलेबस (Unit 5)](/mppsc/prelims-syllabus), [MPPSC Mains Paper 2](/mppsc/mains-syllabus), UPSC और अन्य प्रतियोगी परीक्षाओं की दृष्टि से 107वें संविधान संशोधन अधिनियम 2026 के प्रमुख प्रावधानों को सरल भाषा में समझाता है।"
          ),
          createTable(
            "s1-t1",
            "107वां संविधान संशोधन अधिनियम 2026: एक नजर में",
            ["विवरण", "महत्वपूर्ण जानकारी"],
            [
              ["अधिनियम का नाम", "संविधान (107वां संशोधन) अधिनियम, 2026"],
              ["मूल विधेयक", "संविधान (132वां संशोधन) विधेयक, 2026"],
              ["लोकसभा में पेश", "30 नवंबर 2026"],
              ["लोकसभा से पारित", "1 दिसंबर 2026"],
              ["राज्यसभा से पारित", "3 दिसंबर 2026"],
              ["राष्ट्रपति की स्वीकृति", "12 दिसंबर 2026"],
              ["संबंधित मंत्रालय", "विधि एवं न्याय मंत्रालय"],
              ["प्रमुख विषय", "परिसीमन, महिला आरक्षण एवं सदन की सदस्य संख्या में वृद्धि"],
              ["महिला आरक्षण", "एक-तिहाई यानी 33⅓ प्रतिशत"],
              ["लोकसभा की अधिकतम संवैधानिक सदस्य संख्या", "850"],
              ["राज्य विधानसभाओं की अधिकतम सदस्य संख्या", "650"],
              ["आरक्षण की अवधि", "15 वर्ष; संसद कानून द्वारा अवधि बढ़ा सकती है"],
            ]
          ),
          p("s1-h3", "107वां संविधान संशोधन अधिनियम 2026 चर्चा में क्यों है?", "h3"),
          p(
            "s1-p4",
            "12 दिसंबर 2026 को राष्ट्रपति की स्वीकृति मिलने के बाद संविधान (132वां संशोधन) विधेयक, 2026 अधिनियम बन गया। इस संशोधन के माध्यम से महिलाओं के लिए लोकसभा, राज्य विधानसभाओं और संबंधित केंद्रशासित प्रदेशों की विधानसभाओं में एक-तिहाई सीटों के आरक्षण को प्रभावी बनाने की संवैधानिक व्यवस्था की गई है।"
          ),
          p(
            "s1-p5",
            "इसका महत्वपूर्ण पहलू यह है कि महिला आरक्षण को लागू करने के लिए लोकसभा और विधानसभाओं की मौजूदा सीटों में 50 प्रतिशत वृद्धि तथा परिसीमन की व्यवस्था को जोड़ा गया है।"
          ),
          p(
            "s1-bq",
            "**ध्यान दें:** अधिनियम को राष्ट्रपति की स्वीकृति मिलना और परिसीमन आयोग द्वारा नई निर्वाचन क्षेत्रों की सीमाएं निर्धारित करना अलग-अलग प्रक्रियाएं हैं। सीटों की वास्तविक निर्वाचन क्षेत्रवार स्थिति परिसीमन प्रक्रिया पूरी होने के बाद ही स्पष्ट होगी।",
            "blockquote"
          ),
        ],
        bodyEn: [
          p(
            "s1-en-p1",
            "**12 December 2026 became a landmark date in India's constitutional and electoral history.** After receiving Presidential assent, the Constitution (132nd Amendment) Bill, 2026 became the **Constitution (107th Amendment) Act, 2026**. Its primary objective is to operationalize one-third reservation for women in Parliament and State Legislative Assemblies alongside a 50% increase in Lok Sabha and Assembly seats and a new delimitation framework."
          ),
          p(
            "s1-en-p2",
            "Alongside this constitutional amendment, two supporting laws related to Delimitation and Union Territory Legislatures have also been enacted. Read the earlier parliamentary seat-math breakdown in our [Delimitation Bill 2026 & Madhya Pradesh Seats Analysis](/en/current-affairs/delimitation-bill-2026-madhya-pradesh-seats-women-reservation)."
          ),
          p(
            "s1-en-p3",
            "This article explains all key provisions of the 107th Constitutional Amendment Act 2026 for [MPPSC Prelims Syllabus (Unit 5)](/en/mppsc/prelims-syllabus), [MPPSC Mains Paper 2](/en/mppsc/mains-syllabus), and UPSC Civil Services."
          ),
          createTable(
            "s1-en-t1",
            "107th Constitutional Amendment Act 2026: At a Glance",
            ["Particulars", "Key Details"],
            [
              ["Name of Act", "Constitution (107th Amendment) Act, 2026"],
              ["Original Bill", "Constitution (132nd Amendment) Bill, 2026"],
              ["Introduced in Lok Sabha", "30 November 2026"],
              ["Passed by Lok Sabha", "1 December 2026"],
              ["Passed by Rajya Sabha", "3 December 2026"],
              ["Presidential Assent", "12 December 2026"],
              ["Concerned Ministry", "Ministry of Law and Justice"],
              ["Core Subjects", "Delimitation, Women's Reservation & 50% Seat Expansion"],
              ["Women's Reservation", "One-third (33⅓ percent)"],
              ["Max Constitutional Strength of Lok Sabha", "850"],
              ["Max Strength of State Legislative Assemblies", "650"],
              ["Reservation Duration", "15 years (extendable by Parliament by law)"],
            ]
          ),
          p("s1-en-h3", "Why is the 107th Constitutional Amendment Act 2026 in News?", "h3"),
          p(
            "s1-en-p4",
            "Following Presidential assent on 12 December 2026, the Constitution (132nd Amendment) Bill, 2026 officially became an Act, creating the constitutional mechanism to implement one-third reservation for women in the Lok Sabha, State Assemblies, and legislative UT assemblies."
          ),
          p(
            "s1-en-bq",
            "**Note:** Presidential assent to the Act and constituency boundary demarcation by the Delimitation Commission are distinct steps. Exact constituency-wise seat positions will be finalized only after delimitation is completed.",
            "blockquote"
          ),
        ],
      },
      {
        _key: "sec-2-three-laws",
        kind: "keyHighlights",
        title: "2. 107वें संविधान संशोधन से संबंधित तीन प्रमुख कानून एवं संसदीय प्रक्रिया",
        titleEn: "2. Three Key Laws & Parliamentary Approval Process (Article 368)",
        body: [
          p("s2-p0", "इस संवैधानिक सुधार को लागू करने के लिए तीन विधायी उपाय किए गए हैं:"),
          p("s2-h3-1", "1. संविधान (107वां संशोधन) अधिनियम, 2026", "h3"),
          p("s2-b1", "• महिला आरक्षण क्रियान्वयन: महिलाओं के लिए लोकसभा एवं राज्य विधानसभाओं में एक-तिहाई आरक्षण की व्यवस्था को प्रभावी बनाना।"),
          p("s2-b2", "• 50% सीट वृद्धि: लोकसभा और राज्य विधानसभाओं की सदस्य संख्या में 50 प्रतिशत वृद्धि का संवैधानिक आधार तैयार करना।"),
          p("s2-b3", "• संवैधानिक संशोधन: परिसीमन और महिला राजनीतिक प्रतिनिधित्व से संबंधित संवैधानिक प्रावधानों में बदलाव करना।"),
          p("s2-h3-2", "2. परिसीमन (द्वितीय) अधिनियम, 2026", "h3"),
          p("s2-b4", "• निर्वाचन क्षेत्र पुनर्निर्धारण: लोकसभा और राज्य विधानसभाओं के निर्वाचन क्षेत्रों का पुनर्निर्धारण करना।"),
          p("s2-b5", "• सीट पुनर्समायोजन: राज्यों और केंद्रशासित प्रदेशों के बीच सीटों का पुनर्समायोजन करना।"),
          p("s2-b6", "• सीमा निर्धारण: निर्वाचन क्षेत्रों की भौगोलिक सीमाओं का निर्धारण करना तथा नई सीट व्यवस्था के अनुरूप परिसीमन आयोग की प्रक्रिया को आगे बढ़ाना।"),
          p("s2-h3-3", "3. संघ राज्य क्षेत्र विधि (संशोधन) द्वितीय अधिनियम, 2026", "h3"),
          p("s2-b7", "• केंद्रशासित प्रदेशों में संशोधन: दिल्ली, पुडुचेरी और जम्मू-कश्मीर जैसे विधानसभा वाले केंद्रशासित प्रदेशों से संबंधित व्यवस्थाओं में संशोधन करना।"),
          p("s2-b8", "• सदस्य संख्या एवं महिला प्रतिनिधित्व: केंद्रशासित प्रदेशों की विधानसभाओं की सदस्य संख्या, नामित सदस्यों तथा महिला प्रतिनिधित्व के प्रावधानों में बदलाव करना।"),
          createImage(
            "s2-img",
            parliamentAsset._id,
            "भारतीय संसद एवं संविधान — 107वां संविधान संशोधन अधिनियम 2026",
            "अनुच्छेद 368 के अंतर्गत विशेष बहुमत एवं आधे राज्यों के अनुमोदन के बाद 107वां संविधान संशोधन अधिनियम, 2026 पारित हुआ"
          ),
          p("s2-h3-4", "107वां संविधान संशोधन अधिनियम बनने की पूरी प्रक्रिया", "h3"),
          createTable(
            "s2-t1",
            "107वां संविधान संशोधन: विधायी समयरेखा (नवंबर–दिसंबर 2026)",
            ["तारीख", "प्रमुख घटनाक्रम"],
            [
              ["30 नवंबर 2026", "तीनों विधेयक लोकसभा में प्रस्तुत किए गए।"],
              ["1 दिसंबर 2026", "लोकसभा ने तीनों विधेयकों को पारित किया।"],
              ["3 दिसंबर 2026", "राज्यसभा ने तीनों विधेयकों को पारित किया।"],
              ["7 दिसंबर 2026", "राज्यों की विधानसभाओं में संविधान संशोधन के अनुमोदन की प्रक्रिया शुरू हुई।"],
              ["10 दिसंबर 2026", "आवश्यक 14 राज्यों से अनुमोदन प्राप्त होने के साथ आधे राज्यों की संवैधानिक शर्त पूरी हुई।"],
              ["12 दिसंबर 2026", "राष्ट्रपति की स्वीकृति के बाद संविधान संशोधन अधिनियम बन गया।"],
            ]
          ),
          p("s2-h3-5", "संसद में मतदान की स्थिति (अनुच्छेद 368)", "h3"),
          createTable(
            "s2-t2",
            "संसद में मतदान आंकड़े",
            ["सदन", "पक्ष में", "विपक्ष में"],
            [
              ["लोकसभा", "363", "166"],
              ["राज्यसभा", "177", "65"],
            ]
          ),
          p(
            "s2-p6",
            "संविधान संशोधन विधेयक को पारित करने के लिए **अनुच्छेद 368** के अंतर्गत विशेष बहुमत आवश्यक होता है। इस संशोधन के लिए राज्यों के कम-से-कम आधे विधानमंडलों का अनुमोदन भी आवश्यक था। भारत में कुल 28 राज्य हैं, इसलिए कम-से-कम **14 राज्यों** के अनुमोदन की संवैधानिक शर्त पूरी की गई।"
          ),
        ],
        bodyEn: [
          p("s2-en-p0", "Three legislative enactments implement this constitutional reform:"),
          p("s2-en-h3-1", "1. Constitution (107th Amendment) Act, 2026", "h3"),
          p("s2-en-b1", "• Women's Reservation Rollout: Operationalizes one-third reservation for women in the Lok Sabha and State Legislative Assemblies."),
          p("s2-en-b2", "• 50% Seat Expansion: Creates the constitutional basis for increasing Lok Sabha and State Assembly strengths by 50%."),
          p("s2-en-b3", "• Constitutional Amendments: Modifies provisions governing delimitation and women's political representation."),
          p("s2-en-h3-2", "2. Delimitation (Second) Act, 2026", "h3"),
          p("s2-en-b4", "• Constituency Redrawing: Re-determines Lok Sabha and State Assembly constituencies."),
          p("s2-en-b5", "• Seat Readjustment: Adjusts seats across States and Union Territories and empowers the Delimitation Commission."),
          p("s2-en-h3-3", "3. Union Territories Laws (Amendment) Second Act, 2026", "h3"),
          p("s2-en-b7", "• UT Assemblies: Updates provisions for Delhi, Puducherry, and Jammu & Kashmir legislative assemblies regarding seat counts, nominated members, and women's reservation."),
          createImage(
            "s2-en-img",
            parliamentAsset._id,
            "Indian Parliament and Constitution — 107th Constitutional Amendment Act 2026",
            "Passed under Article 368 with special majority and ratification by half of India's state legislatures"
          ),
          p("s2-en-h3-4", "Complete Legislative Timeline (Nov–Dec 2026)", "h3"),
          createTable(
            "s2-en-t1",
            "107th Constitutional Amendment Timeline",
            ["Date", "Milestone"],
            [
              ["30 November 2026", "All three bills introduced in Lok Sabha."],
              ["1 December 2026", "Passed by Lok Sabha."],
              ["3 December 2026", "Passed by Rajya Sabha."],
              ["7 December 2026", "State legislature ratification process began."],
              ["10 December 2026", "Required ratification from 14 states (half of 28 states) completed."],
              ["12 December 2026", "Presidential assent granted; became the 107th Amendment Act."],
            ]
          ),
          createTable(
            "s2-en-t2",
            "Parliamentary Voting Tally",
            ["House", "Ayes (In Favour)", "Noes (Against)"],
            [
              ["Lok Sabha", "363", "166"],
              ["Rajya Sabha", "177", "65"],
            ]
          ),
          p(
            "s2-en-p6",
            "Under **Article 368**, passing this amendment required a special majority in both Houses plus ratification by at least half of the 28 state legislatures (**14 states**)."
          ),
        ],
      },
      {
        _key: "sec-3-women-and-seats",
        kind: "keyAspects",
        title: "3. महिला आरक्षण, लोकसभा (850) एवं विधानसभा (650) की सदस्य संख्या में बदलाव",
        titleEn: "3. Women's Reservation & Seat Strength Changes in Lok Sabha (850) & Assemblies (650)",
        body: [
          p("s3-h3-1", "महिला राजनीतिक प्रतिनिधित्व से संबंधित प्रमुख घटनाक्रम", "h3"),
          createTable(
            "s3-t1",
            "महिला राजनीतिक प्रतिनिधित्व: ऐतिहासिक घटनाक्रम",
            ["वर्ष", "प्रमुख घटनाक्रम"],
            [
              ["1992", "73वां एवं 74वां संविधान संशोधन"],
              ["1993", "पंचायती राज एवं नगरीय निकायों में महिला आरक्षण की संवैधानिक व्यवस्था प्रभावी"],
              ["1996", "संसद में महिला आरक्षण विधेयक प्रस्तुत"],
              ["2010", "महिला आरक्षण विधेयक राज्यसभा से पारित"],
              ["2023", "106वां संविधान संशोधन अधिनियम (नारी शक्ति वंदन अधिनियम)"],
              ["2026", "107वां संविधान संशोधन अधिनियम"],
            ]
          ),
          p("s3-h3-2", "106वां संविधान संशोधन अधिनियम, 2023 (नारी शक्ति वंदन अधिनियम)", "h3"),
          p("s3-b1", "• नारी शक्ति वंदन अधिनियम: इसे नारी शक्ति वंदन अधिनियम के नाम से जाना जाता है।"),
          p("s3-b2", "• एक-तिहाई आरक्षण: इसके माध्यम से लोकसभा और राज्य विधानसभाओं तथा SC/ST आरक्षित सीटों में भी महिलाओं के लिए 33⅓% आरक्षण का प्रावधान किया गया।"),
          p("s3-b3", "• जनगणना व परिसीमन से जुड़ाव: 107वें संशोधन का उद्देश्य महिला आरक्षण को परिसीमन और सदनों की सदस्य संख्या में प्रस्तावित 50% वृद्धि के साथ प्रभावी बनाना है।"),
          p("s3-h3-3", "लोकसभा की सदस्य संख्या में क्या बदलाव होगा? (अनुच्छेद 81)", "h3"),
          p(
            "s3-p1",
            "भारतीय संविधान के **अनुच्छेद 81** में लोकसभा की संरचना और सदस्य संख्या से संबंधित प्रावधान हैं। 107वें संविधान संशोधन के बाद लोकसभा की अधिकतम संवैधानिक सदस्य संख्या **550 से बढ़ाकर 850** कर दी गई है।"
          ),
          createTable(
            "s3-t2",
            "लोकसभा की पूर्व बनाम संशोधित अधिकतम सदस्य संख्या",
            ["प्रतिनिधित्व", "पूर्व अधिकतम संख्या", "संशोधित अधिकतम संख्या"],
            [
              ["राज्यों के प्रतिनिधि", "530", "815"],
              ["केंद्रशासित प्रदेशों के प्रतिनिधि", "20", "35"],
              ["कुल अधिकतम सीमा", "550", "850"],
            ]
          ),
          p(
            "s3-bq1",
            "**महत्वपूर्ण बात:** 850 लोकसभा की अधिकतम संवैधानिक सदस्य संख्या है। इसका अर्थ यह नहीं है कि सभी 850 सीटें तत्काल भर दी गई हैं। वास्तविक सीटों का आवंटन और निर्वाचन क्षेत्रों की सीमाएं परिसीमन प्रक्रिया के माध्यम से निर्धारित होंगी।",
            "blockquote"
          ),
          p("s3-h3-4", "राज्य विधानसभाओं की सदस्य संख्या में वृद्धि (अनुच्छेद 170)", "h3"),
          p("s3-p2", "भारतीय संविधान का **अनुच्छेद 170** राज्य विधानसभाओं की संरचना से संबंधित है। संशोधन के तहत राज्य विधानसभा की अधिकतम सदस्य संख्या **500 से बढ़ाकर 650** की गई है और वर्तमान सीटों में 50 प्रतिशत वृद्धि का प्रावधान किया गया है।"),
          createTable(
            "s3-t3",
            "50 प्रतिशत सीट वृद्धि का गणितीय उदाहरण",
            ["वर्तमान सीटें", "50% वृद्धि के बाद अनुमान"],
            [
              ["20", "30"],
              ["21", "32 के आसपास"],
              ["25", "38 के आसपास"],
              ["100", "150"],
              ["200", "300"],
            ]
          ),
          p("s3-h3-5", "महिला आरक्षण के प्रमुख प्रावधान एवं लागू होने वाले सदन", "h3"),
          p("s3-b4", "• लोकसभा व राज्य विधानसभाएं: लोकसभा एवं राज्य विधानसभाओं में महिलाओं के लिए एक-तिहाई (33⅓%) सीटें आरक्षित होंगी।"),
          p("s3-b5", "• SC/ST कोटा में उप-आरक्षण: अनुसूचित जाति एवं अनुसूचित जनजाति के लिए आरक्षित सीटों में भी संबंधित वर्ग की महिलाओं के लिए एक-तिहाई आरक्षण होगा।"),
          p("s3-b6", "• 15 वर्ष की अवधि: आरक्षण की अवधि 15 वर्ष निर्धारित की गई है, जिसे संसद कानून बनाकर बढ़ा सकती है।"),
          createTable(
            "s3-t4",
            "किन सदनों में महिला आरक्षण लागू होगा?",
            ["सदन", "महिला आरक्षण की स्थिति"],
            [
              ["लोकसभा", "एक-तिहाई (33⅓%)"],
              ["राज्य विधानसभा", "एक-तिहाई (33⅓%)"],
              ["दिल्ली विधानसभा (अनुच्छेद 239AA)", "एक-तिहाई (33⅓%)"],
              ["पुडुचेरी विधानसभा", "संबंधित संशोधित व्यवस्था के अनुसार"],
              ["जम्मू-कश्मीर विधानसभा", "संबंधित संशोधित व्यवस्था के अनुसार"],
              ["राज्यसभा", "इस व्यवस्था में आरक्षण का प्रावधान नहीं"],
              ["विधान परिषद", "इस व्यवस्था में आरक्षण का प्रावधान नहीं"],
            ]
          ),
          createTable(
            "s3-t5",
            "महिला आरक्षण से संबंधित संवैधानिक अनुच्छेद",
            ["अनुच्छेद", "संवैधानिक विषय"],
            [
              ["अनुच्छेद 330A", "लोकसभा में महिलाओं के लिए आरक्षण"],
              ["अनुच्छेद 332A", "राज्य विधानसभाओं में महिलाओं के लिए आरक्षण"],
              ["अनुच्छेद 334A", "महिला आरक्षण के लागू होने, 15 वर्ष की अवधि एवं संबंधित प्रावधान"],
              ["अनुच्छेद 239AA", "राष्ट्रीय राजधानी क्षेत्र दिल्ली से संबंधित विशेष प्रावधान"],
            ]
          ),
        ],
        bodyEn: [
          p("s3-en-h3-1", "Timeline of Women's Political Representation in India", "h3"),
          createTable(
            "s3-en-t1",
            "Milestones in Women's Political Representation",
            ["Year", "Key Milestone"],
            [
              ["1992", "73rd and 74th Constitutional Amendments enacted"],
              ["1993", "Women's reservation in Panchayati Raj & Urban Local Bodies came into force"],
              ["1996", "Women's Reservation Bill first introduced in Parliament"],
              ["2010", "Women's Reservation Bill passed by Rajya Sabha"],
              ["2023", "106th Constitutional Amendment Act (Nari Shakti Vandan Adhiniyam)"],
              ["2026", "107th Constitutional Amendment Act"],
            ]
          ),
          p("s3-en-h3-2", "Changes in Lok Sabha & State Assembly Strengths (Articles 81 & 170)", "h3"),
          p(
            "s3-en-p1",
            "Under **Article 81**, the maximum constitutional ceiling of the Lok Sabha has been raised from **550 to 850** (815 from States + 35 from Union Territories). Under **Article 170**, the maximum strength of a State Legislative Assembly has been raised from **500 to 650**, alongside a 50% expansion mechanism."
          ),
          createTable(
            "s3-en-t2",
            "Lok Sabha Maximum Constitutional Strength",
            ["Representation", "Previous Limit", "Revised Limit"],
            [
              ["Representatives of States", "530", "815"],
              ["Representatives of Union Territories", "20", "35"],
              ["Total Constitutional Ceiling", "550", "850"],
            ]
          ),
          createTable(
            "s3-en-t4",
            "Applicability of One-Third Women's Reservation by House",
            ["Legislative Body", "Women's Reservation Status"],
            [
              ["Lok Sabha", "One-third (33⅓%)"],
              ["State Legislative Assemblies", "One-third (33⅓%)"],
              ["Delhi Assembly (Article 239AA)", "One-third (33⅓%)"],
              ["Puducherry & J&K Assemblies", "As per amended statutory provisions"],
              ["Rajya Sabha", "No reservation under this provision"],
              ["State Legislative Councils", "No reservation under this provision"],
            ]
          ),
          createTable(
            "s3-en-t5",
            "Key Constitutional Articles for Women's Reservation",
            ["Article", "Subject"],
            [
              ["Article 330A", "Reservation of seats for women in Lok Sabha"],
              ["Article 332A", "Reservation of seats for women in State Legislative Assemblies"],
              ["Article 334A", "Commencement, 15-year duration, and rotation provisions"],
              ["Article 239AA", "Special provisions for NCT of Delhi"],
            ]
          ),
        ],
      },
      {
        _key: "sec-4-delimitation-mp",
        kind: "background",
        title: "4. परिसीमन आयोग, इतिहास (1952–2008), वर्ष 2051 और मध्य प्रदेश पर संभावित प्रभाव",
        titleEn: "4. Delimitation Commission, History (1952–2008), 2051 Freeze & Impact on Madhya Pradesh",
        body: [
          p("s4-h3-1", "परिसीमन क्या है? (What is Delimitation?)", "h3"),
          p(
            "s4-p1",
            "**परिसीमन (Delimitation)** वह प्रक्रिया है जिसके अंतर्गत लोकसभा और विधानसभा के निर्वाचन क्षेत्रों की सीमाओं का पुनर्निर्धारण किया जाता है। इसका उद्देश्य जनसंख्या और भौगोलिक परिस्थितियों के आधार पर निर्वाचन क्षेत्रों में उचित प्रतिनिधित्व सुनिश्चित करना है।"
          ),
          p("s4-b1", "• प्रमुख उद्देश्य: जनसंख्या संतुलन बनाए रखना, SC/ST आरक्षित निर्वाचन क्षेत्रों का निर्धारण करना और लोकतांत्रिक प्रतिनिधित्व को संतुलित बनाना।"),
          p("s4-b2", "• प्रमुख आधार: जनसंख्या का वितरण, भौगोलिक स्थिति, प्रशासनिक इकाइयों की सीमाएं, भौगोलिक सघनता तथा आवागमन की सुविधाएं।"),
          createTable(
            "s4-t1",
            "परिसीमन से संबंधित संवैधानिक अनुच्छेद",
            ["अनुच्छेद", "विषय"],
            [
              ["अनुच्छेद 81", "लोकसभा की संरचना"],
              ["अनुच्छेद 82", "प्रत्येक जनगणना के बाद लोकसभा सीटों का पुनर्समायोजन"],
              ["अनुच्छेद 170", "राज्य विधानसभाओं की संरचना"],
              ["अनुच्छेद 327", "निर्वाचन संबंधी कानून बनाने की संसद की शक्ति"],
              ["अनुच्छेद 329", "निर्वाचन मामलों में न्यायालयों के हस्तक्षेप पर प्रतिबंध"],
            ]
          ),
          p("s4-h3-2", "भारत में परिसीमन का इतिहास एवं प्रमुख संशोधन", "h3"),
          createTable(
            "s4-t2",
            "भारत में अब तक गठित चार परिसीमन आयोग",
            ["परिसीमन आयोग", "गठन वर्ष", "संबंधित जनगणना"],
            [
              ["प्रथम परिसीमन आयोग", "1952", "1951"],
              ["द्वितीय परिसीमन आयोग", "1963", "1961"],
              ["तृतीय परिसीमन आयोग", "1973", "1971"],
              ["चतुर्थ परिसीमन आयोग (अध्यक्ष: न्यायमूर्ति कुलदीप सिंह)", "2002 (2008 में लागू)", "2001"],
            ]
          ),
          p("s4-b3", "• 42वां संविधान संशोधन, 1976: जनसंख्या नियंत्रण को प्रोत्साहित करने हेतु 1971 की जनगणना के आधार पर सीटों की संख्या को स्थिर रखा गया।"),
          p("s4-b4", "• 84वां संविधान संशोधन, 2001: सीटों के पुनर्समायोजन पर रोक को वर्ष 2026 के बाद होने वाली पहली जनगणना के आंकड़े प्रकाशित होने तक बढ़ाया गया।"),
          p("s4-b5", "• 87वां संविधान संशोधन, 2003: निर्वाचन क्षेत्रों की सीमाओं के लिए 2001 की जनगणना को आधार बनाया गया, जबकि राज्यों के बीच आवंटन 1971 पर स्थिर रहा।"),
          p("s4-b6", "• परिसीमन आयोग की प्रकृति: परिसीमन आयोग संवैधानिक निकाय नहीं, बल्कि **वैधानिक निकाय (Statutory Body)** है जिसकी अध्यक्षता सर्वोच्च न्यायालय के सेवारत या सेवानिवृत्त न्यायाधीश करते हैं।"),
          p("s4-b7", "• वर्ष 2051 का महत्व: नई व्यवस्था में परिसीमन के बाद निर्धारित सीटों के आवंटन और निर्वाचन क्षेत्रों की सीमाओं को **वर्ष 2051** तक स्थिर रखने का प्रावधान किया गया है।"),
          createImage(
            "s4-img",
            mpMapAsset._id,
            "मध्य प्रदेश में परिसीमन 2026 और सीट विस्तार — Delimitation Commission India MP",
            "50% सीट वृद्धि के अनुमान के अनुसार मध्य प्रदेश में लोकसभा सीटें 29 से ~44 और विधानसभा सीटें 230 से 345 तक हो सकती हैं"
          ),
          p("s4-h3-3", "107वें संविधान संशोधन का मध्य प्रदेश पर संभावित प्रभाव", "h3"),
          p(
            "s4-p2",
            "वर्तमान में मध्य प्रदेश में **29 लोकसभा सीटें** और **230 विधानसभा सीटें** हैं। यदि इन मौजूदा सीटों पर 50 प्रतिशत वृद्धि का गणितीय अनुमान लगाया जाए (विस्तृत गणित हमारे [परिसीमन विधेयक 2026 लेख](/current-affairs/delimitation-bill-2026-madhya-pradesh-seats-women-reservation) में देखें):"
          ),
          createTable(
            "s4-t3",
            "मध्य प्रदेश: वर्तमान बनाम 50% वृद्धि का संभावित अनुमान",
            ["सदन", "वर्तमान सीटें", "50% वृद्धि का अनुमान"],
            [
              ["लोकसभा", "29", "लगभग 44"],
              ["मध्य प्रदेश विधानसभा", "230", "345"],
            ]
          ),
          p(
            "s4-bq1",
            "**महत्वपूर्ण स्पष्टीकरण:** 44 लोकसभा सीटें और 345 विधानसभा सीटें केवल 50 प्रतिशत वृद्धि के आधार पर निकाले गए गणितीय अनुमान हैं। वास्तविक संख्या परिसीमन आयोग द्वारा तय की जाएगी।",
            "blockquote"
          ),
          p("s4-h3-4", "107वें और 106वें संविधान संशोधन में अंतर", "h3"),
          createTable(
            "s4-t4",
            "106वां बनाम 107वां संविधान संशोधन: तुलनात्मक तालिका",
            ["आधार", "106वां संशोधन, 2023", "107वां संशोधन, 2026"],
            [
              ["मूल विषय", "महिला आरक्षण (नारी शक्ति वंदन)", "परिसीमन, 50% सीट वृद्धि और महिला आरक्षण का क्रियान्वयन"],
              ["लोकसभा अधिकतम सीमा", "550", "850"],
              ["विधानसभा अधिकतम सीमा", "500", "650"],
              ["महिला आरक्षण", "एक-तिहाई (33⅓%)", "एक-तिहाई (33⅓%)"],
              ["परिसीमन से संबंध", "आरक्षण के क्रियान्वयन से जुड़ा", "नई परिसीमन एवं विस्तारित सदन व्यवस्था का आधार"],
            ]
          ),
        ],
        bodyEn: [
          p("s4-en-h3-1", "What is Delimitation & Its Constitutional History?", "h3"),
          p(
            "s4-en-p1",
            "**Delimitation** is the process of redrawing boundaries of Lok Sabha and Assembly constituencies based on population and geography. India has constituted four Delimitation Commissions so far (**1952, 1963, 1973, and 2002** chaired by Justice Kuldip Singh). Note that the Delimitation Commission is a **statutory body**, not a constitutional body."
          ),
          createTable(
            "s4-en-t1",
            "Constitutional Articles Related to Delimitation",
            ["Article", "Subject"],
            [
              ["Article 81", "Composition of Lok Sabha"],
              ["Article 82", "Readjustment after each census"],
              ["Article 170", "Composition of State Legislative Assemblies"],
              ["Article 327", "Power of Parliament to make provision with respect to elections"],
              ["Article 329", "Bar to interference by courts in electoral matters"],
            ]
          ),
          p("s4-en-b1", "• 42nd Amendment (1976): Froze seat counts based on the 1971 Census."),
          p("s4-en-b2", "• 84th Amendment (2001): Extended the seat-readjustment freeze until the first census published after 2026."),
          p("s4-en-b3", "• 87th Amendment (2003): Used 2001 Census for internal constituency redrawing while keeping inter-state allocation frozen on 1971."),
          p("s4-en-b4", "• Significance of 2051: The new framework freezes inter-state seat allocations and boundaries post-delimitation until 2051."),
          createImage(
            "s4-en-img",
            mpMapAsset._id,
            "Madhya Pradesh Delimitation 2026 Seat Projection",
            "Under a 50% expansion projection, Madhya Pradesh Lok Sabha seats may rise from 29 to ~44 and Assembly seats from 230 to 345"
          ),
          p("s4-en-h3-2", "Impact on Madhya Pradesh & 106th vs 107th Amendment Comparison", "h3"),
          createTable(
            "s4-en-t3",
            "Madhya Pradesh: Current vs Projected Seats (50% Expansion)",
            ["House", "Current Seats", "Projected Seats (50% Increase)"],
            [
              ["Lok Sabha", "29", "Approx. 44"],
              ["Madhya Pradesh Vidhan Sabha", "230", "345"],
            ]
          ),
          createTable(
            "s4-en-t4",
            "106th vs 107th Constitutional Amendment",
            ["Basis", "106th Amendment (2023)", "107th Amendment (2026)"],
            [
              ["Core Focus", "Women's Reservation (Nari Shakti Vandan)", "Delimitation, 50% Seat Expansion & Women's Reservation Rollout"],
              ["Lok Sabha Max Ceiling", "550", "850"],
              ["Assembly Max Ceiling", "500", "650"],
              ["Women's Quota", "One-third (33⅓%)", "One-third (33⅓%)"],
            ]
          ),
        ],
      },
      {
        _key: "sec-5-exam-points",
        kind: "prelimsPoint",
        title: "5. MPPSC & UPSC परीक्षा के लिए महत्वपूर्ण तथ्य एवं निष्कर्ष",
        titleEn: "5. High-Yield MPPSC & UPSC Exam Facts & Conclusion",
        body: [
          p("s5-b1", "• मूल विधेयक: 107वां संविधान संशोधन अधिनियम, 2026 का मूल विधेयक 132वां संविधान संशोधन विधेयक था।"),
          p("s5-b2", "• राष्ट्रपति की स्वीकृति: 12 दिसंबर 2026 (14 राज्यों के अनुमोदन के बाद)।"),
          p("s5-b3", "• अधिकतम संवैधानिक सीमा: लोकसभा – 850 (815 राज्य + 35 UT); राज्य विधानसभा – 650।"),
          p("s5-b4", "• महिला आरक्षण: एक-तिहाई (33⅓%), अवधि – 15 वर्ष (अनुच्छेद 330A, 332A, 334A)।"),
          p("s5-b5", "• परिसीमन आयोग: वैधानिक निकाय (Statutory Body); 42वां (1976), 84वां (2001) और 87वां (2003) संशोधन।"),
          p(
            "s5-p1",
            "**निष्कर्ष:** 107वां संविधान संशोधन अधिनियम, 2026 भारत की चुनावी और संसदीय व्यवस्था में एक ऐतिहासिक बदलाव है। MPPSC और UPSC अभ्यर्थियों के लिए यह विषय अत्यंत महत्वपूर्ण है। अधिक अभ्यास के लिए हमारे [MPPSC करंट अफेयर्स हब](/mppsc-current-affairs), [MPPSC स्टैटिक नोट्स](/mppsc-notes) और [संविधान दिवस 2026 लेख](/current-affairs/constitution-day-2026-history-theme-preamble) भी अवश्य पढ़ें।"
          ),
        ],
        bodyEn: [
          p("s5-en-b1", "• Original Bill: 132nd Constitutional Amendment Bill, 2026; Presidential Assent: 12 December 2026."),
          p("s5-en-b2", "• Max Ceilings: Lok Sabha – 850 (815 States + 35 UTs); State Assemblies – 650."),
          p("s5-en-b3", "• Women's Reservation: One-third (33⅓%) for 15 years (Articles 330A, 332A, 334A); not applicable to Rajya Sabha or Legislative Councils."),
          p("s5-en-b4", "• Delimitation Commission: Statutory body; linked to 42nd (1976), 84th (2001), and 87th (2003) Amendments."),
          p(
            "s5-en-p1",
            "**Conclusion:** The 107th Constitutional Amendment Act, 2026 marks a landmark reform in India's parliamentary democracy. Explore more Polity & Current Affairs notes on our [MPPSC Current Affairs Hub](/en/mppsc-current-affairs) and [Constitution Day 2026 Guide](/en/current-affairs/constitution-day-2026-history-theme-preamble)."
          ),
        ],
      },
    ],
    faqs: [
      {
        question: "107वां संविधान संशोधन अधिनियम 2026 कब लागू हुआ?",
        questionEn: "When did the 107th Constitutional Amendment Act 2026 receive Presidential assent?",
        answer:
          "राष्ट्रपति ने 12 दिसंबर 2026 को इसे स्वीकृति प्रदान की। अधिनियम के प्रावधानों और परिसीमन प्रक्रिया के प्रभावी क्रियान्वयन को संबंधित अधिसूचनाओं एवं कानूनी प्रक्रिया के अनुसार समझना चाहिए।",
        answerEn:
          "The President of India granted assent on 12 December 2026 after ratification by 14 states. Operationalization of constituencies follows the Delimitation Commission notifications.",
      },
      {
        question: "107वें संविधान संशोधन का मुख्य उद्देश्य क्या है?",
        questionEn: "What is the main objective of the 107th Constitutional Amendment Act 2026?",
        answer:
          "इसका मुख्य उद्देश्य लोकसभा और राज्य विधानसभाओं में महिलाओं के लिए एक-तिहाई आरक्षण को प्रभावी बनाने के साथ सदनों की सदस्य संख्या में 50 प्रतिशत वृद्धि और नए परिसीमन की व्यवस्था करना है।",
        answerEn:
          "Its primary objective is to operationalize one-third reservation for women in the Lok Sabha and State Assemblies alongside a 50% seat expansion and a fresh delimitation process.",
      },
      {
        question: "लोकसभा की अधिकतम सदस्य संख्या कितनी होगी?",
        questionEn: "What is the revised maximum constitutional strength of the Lok Sabha?",
        answer: "संशोधित संवैधानिक व्यवस्था के अनुसार लोकसभा की अधिकतम सदस्य संख्या 550 से बढ़ाकर 850 (815 राज्य + 35 UT) कर दी गई है।",
        answerEn: "Under the amended Constitution, the maximum strength of the Lok Sabha has been raised from 550 to 850 (815 from States + 35 from Union Territories).",
      },
      {
        question: "राज्य विधानसभाओं की अधिकतम सदस्य संख्या कितनी होगी?",
        questionEn: "What is the revised maximum strength of State Legislative Assemblies?",
        answer: "राज्य विधानसभाओं की अधिकतम सदस्य संख्या 500 से बढ़ाकर 650 की गई है।",
        answerEn: "The maximum constitutional limit for State Legislative Assemblies has been raised from 500 to 650.",
      },
      {
        question: "महिला आरक्षण कितने प्रतिशत होगा?",
        questionEn: "What percentage of seats are reserved for women under this amendment?",
        answer: "महिलाओं के लिए एक-तिहाई अर्थात 33⅓ प्रतिशत सीटों के आरक्षण की व्यवस्था है, जिसकी अवधि 15 वर्ष निर्धारित की गई है।",
        answerEn: "One-third (33⅓%) of seats are reserved for women in the Lok Sabha and State/UT legislative assemblies for an initial period of 15 years.",
      },
      {
        question: "परिसीमन आयोग क्या है?",
        questionEn: "What is the Delimitation Commission?",
        answer: "परिसीमन आयोग एक वैधानिक निकाय (Statutory Body) है, जो निर्वाचन क्षेत्रों की सीमाओं और सीटों के पुनर्निर्धारण का कार्य करता है।",
        answerEn: "The Delimitation Commission is a statutory body constituted by Parliament to redraw constituency boundaries and readjust seats.",
      },
      {
        question: "मध्य प्रदेश में 50 प्रतिशत सीट वृद्धि के बाद कितनी विधानसभा सीटें हो सकती हैं?",
        questionEn: "How many Vidhan Sabha seats could Madhya Pradesh have after a 50% increase?",
        answer:
          "मध्य प्रदेश की वर्तमान 230 विधानसभा सीटों पर 50 प्रतिशत वृद्धि का गणितीय अनुमान 345 सीटें है (तथा लोकसभा में 29 से लगभग 44)। हालांकि अंतिम संख्या परिसीमन आयोग तय करेगा।",
        answerEn:
          "A 50% mathematical projection on Madhya Pradesh's current 230 Assembly seats equals 345 seats (and Lok Sabha from 29 to ~44), though final numbers depend on the Delimitation Commission.",
      },
      {
        question: "106वां संविधान संशोधन किस नाम से जाना जाता है?",
        questionEn: "By what name is the 106th Constitutional Amendment Act known?",
        answer: "106वां संविधान संशोधन अधिनियम, 2023 को नारी शक्ति वंदन अधिनियम कहा जाता है।",
        answerEn: "The 106th Constitutional Amendment Act, 2023 is known as the Nari Shakti Vandan Adhiniyam.",
      },
    ],
    mcqs: [
      {
        question: "संविधान (107वां संशोधन) अधिनियम, 2026 का मूल विधेयक किस नाम से प्रस्तुत किया गया था?",
        questionEn: "Under which bill name was the Constitution (107th Amendment) Act, 2026 originally introduced?",
        options: [
          "संविधान (128वां संशोधन) विधेयक",
          "संविधान (130वां संशोधन) विधेयक",
          "संविधान (132वां संशोधन) विधेयक",
          "संविधान (135वां संशोधन) विधेयक",
        ],
        optionsEn: [
          "Constitution (128th Amendment) Bill",
          "Constitution (130th Amendment) Bill",
          "Constitution (132nd Amendment) Bill",
          "Constitution (135th Amendment) Bill",
        ],
        correctIndex: 2,
        explanation:
          "107वां संविधान संशोधन अधिनियम, 2026 मूल रूप से 30 नवंबर 2026 को 'संविधान (132वां संशोधन) विधेयक, 2026' के रूप में लोकसभा में प्रस्तुत किया गया था।",
        explanationEn:
          "The 107th Amendment Act, 2026 was originally introduced in Lok Sabha on 30 November 2026 as the Constitution (132nd Amendment) Bill, 2026.",
      },
      {
        question: "भारतीय संविधान का कौन-सा अनुच्छेद राज्य विधानसभाओं की संरचना से संबंधित है?",
        questionEn: "Which Article of the Indian Constitution deals with the composition of State Legislative Assemblies?",
        options: ["अनुच्छेद 81", "अनुच्छेद 82", "अनुच्छेद 170", "अनुच्छेद 327"],
        optionsEn: ["Article 81", "Article 82", "Article 170", "Article 327"],
        correctIndex: 2,
        explanation: "अनुच्छेद 170 राज्य विधानसभाओं की संरचना से संबंधित है, जबकि अनुच्छेद 81 लोकसभा की संरचना से संबंधित है।",
        explanationEn: "Article 170 governs the composition of State Legislative Assemblies, whereas Article 81 governs the Lok Sabha.",
      },
      {
        question: "भारत में 1971 की जनगणना के आधार पर सीटों के पुनर्समायोजन पर रोक किस संविधान संशोधन द्वारा लगाई गई थी?",
        questionEn: "Which Constitutional Amendment froze seat readjustment based on the 1971 Census?",
        options: ["24वां संशोधन", "42वां संशोधन", "44वां संशोधन", "52वां संशोधन"],
        optionsEn: ["24th Amendment", "42nd Amendment", "44th Amendment", "52nd Amendment"],
        correctIndex: 1,
        explanation: "42वें संविधान संशोधन अधिनियम, 1976 द्वारा 1971 की जनगणना के आधार पर सीटों की संख्या पर रोक लगाई गई थी।",
        explanationEn: "The 42nd Constitutional Amendment Act, 1976 froze the allocation of seats based on the 1971 Census.",
      },
      {
        question: "नारी शक्ति वंदन अधिनियम किस संविधान संशोधन से संबंधित है?",
        questionEn: "The Nari Shakti Vandan Adhiniyam is associated with which Constitutional Amendment?",
        options: ["103वां संशोधन", "104वां संशोधन", "106वां संशोधन", "107वां संशोधन"],
        optionsEn: ["103rd Amendment", "104th Amendment", "106th Amendment", "107th Amendment"],
        correctIndex: 2,
        explanation: "106वें संविधान संशोधन अधिनियम, 2023 को नारी शक्ति वंदन अधिनियम कहा जाता है।",
        explanationEn: "The 106th Constitutional Amendment Act, 2023 is known as the Nari Shakti Vandan Adhiniyam.",
      },
      {
        question: "भारत में परिसीमन आयोग किस प्रकार का निकाय है?",
        questionEn: "What type of body is the Delimitation Commission of India?",
        options: ["संवैधानिक निकाय", "वैधानिक निकाय", "गैर-सरकारी निकाय", "न्यायिक निकाय"],
        optionsEn: ["Constitutional Body", "Statutory Body", "Non-Governmental Body", "Judicial Body"],
        correctIndex: 1,
        explanation: "परिसीमन आयोग एक वैधानिक निकाय (Statutory Body) है, जिसका गठन संसद द्वारा बनाए गए परिसीमन अधिनियम के तहत किया जाता है।",
        explanationEn: "The Delimitation Commission is a statutory body constituted under a Delimitation Act enacted by Parliament.",
      },
      {
        question: "संविधान (107वां संशोधन) अधिनियम, 2026 को अनुच्छेद 368 के तहत कम से कम कितने राज्यों के अनुमोदन की आवश्यकता थी?",
        questionEn: "Under Article 368, ratification by at least how many state legislatures was required for the 107th Amendment Act, 2026?",
        options: ["10 राज्य", "12 राज्य", "14 राज्य", "21 राज्य"],
        optionsEn: ["10 States", "12 States", "14 States", "21 States"],
        correctIndex: 2,
        explanation: "भारत के 28 राज्यों में से कम से कम आधे यानी 14 राज्यों की विधानसभाओं का अनुमोदन आवश्यक था, जो 10 दिसंबर 2026 को पूरा हुआ।",
        explanationEn: "Ratification by at least half of India's 28 states (14 states) was required and completed on 10 December 2026.",
      },
      {
        question: "107वें संविधान संशोधन अधिनियम, 2026 के बाद लोकसभा की अधिकतम संवैधानिक सदस्य संख्या कितनी निर्धारित की गई है?",
        questionEn: "What is the revised maximum constitutional strength of the Lok Sabha after the 107th Amendment Act, 2026?",
        options: ["650", "750", "815", "850"],
        optionsEn: ["650", "750", "815", "850"],
        correctIndex: 3,
        explanation: "लोकसभा की अधिकतम संवैधानिक सीमा 550 से बढ़ाकर 850 (815 राज्यों से + 35 केंद्रशासित प्रदेशों से) की गई है।",
        explanationEn: "The Lok Sabha maximum ceiling was raised from 550 to 850 (815 from States + 35 from Union Territories).",
      },
      {
        question: "निम्नलिखित में से किस सदन में 106वें एवं 107वें संविधान संशोधन के अंतर्गत एक-तिहाई महिला आरक्षण लागू नहीं होता?",
        questionEn: "In which of the following houses does the one-third women's reservation NOT apply under the 106th/107th Amendments?",
        options: ["लोकसभा", "राज्य विधानसभा", "दिल्ली विधानसभा", "राज्यसभा एवं विधान परिषद"],
        optionsEn: ["Lok Sabha", "State Legislative Assembly", "Delhi Legislative Assembly", "Rajya Sabha & State Legislative Councils"],
        correctIndex: 3,
        explanation: "एक-तिहाई महिला आरक्षण लोकसभा, राज्य विधानसभाओं और दिल्ली जैसी विधानसभा वाले UTs में लागू है, न कि राज्यसभा या विधान परिषदों में।",
        explanationEn: "One-third women's reservation applies to Lok Sabha, State Assemblies, and UT assemblies like Delhi, not to the Rajya Sabha or State Legislative Councils.",
      },
    ],
  };

  for (const { docId, type, nextRef } of targetDocIds) {
    console.log(`📌 Upserting ${docId} (${type})...`);
    await client.createOrReplace({
      _id: docId,
      _type: type,
      ...basePayload,
      nextArticle: { _type: "reference", _ref: nextRef },
    });
    console.log(`✅ Published ${docId}!`);
  }

  console.log("🔗 Updating bi-directional backlinks on delimitation-bill-2026 articles...");
  for (const [oldId, newRef] of [
    ["ca-delimitation-bill-2026-mp-seats", "ca-107th-amendment-act-2026"],
    ["gk-delimitation-bill-2026-mp-seats", "gk-107th-amendment-act-2026"],
  ]) {
    try {
      await client
        .patch(oldId)
        .set({ nextArticle: { _type: "reference", _ref: newRef } })
        .commit();
      console.log(`✅ Linked ${oldId} -> ${newRef}`);
    } catch (err) {
      console.warn(`⚠️ Could not patch ${oldId}:`, err);
    }
  }

  console.log("🎉 Done! 107th Constitutional Amendment Act 2026 published to Sanity CMS.");
}

main().catch((err) => {
  console.error("❌ Fatal error:", err);
  process.exit(1);
});
