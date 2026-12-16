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
  console.log("🚀 Starting upload for 'G20 Summit 2026 (Miami)'...");

  const imagePaths = {
    cover: path.resolve(process.cwd(), "public/images/blog/g20-summit-2026-miami-cover.jpg"),
  };

  for (const [k, filePath] of Object.entries(imagePaths)) {
    if (!fs.existsSync(filePath)) {
      console.error(`❌ Missing image (${k}): ${filePath}`);
      process.exit(1);
    }
  }

  console.log("📸 Uploading cover image to Sanity...");
  const coverAsset = await client.assets.upload("image", fs.createReadStream(imagePaths.cover), {
    filename: "g20-summit-2026-miami-cover.jpg",
    contentType: "image/jpeg",
  });
  console.log("✔ Uploaded cover image asset:", coverAsset._id);

  const docSlug = "g20-summit-2026-in-hindi";
  const publishedAt = "2026-12-16T11:30:00Z";

  const targetDocIds = [
    { docId: "ca-g20-summit-2026", type: "currentAffairs", nextRef: "ca-18th-brics-summit-2026-new-delhi" },
    { docId: "gk-g20-summit-2026", type: "staticGk", nextRef: "gk-international-organizations-headquarters" },
  ];

  const basePayload = {
    title: sanitizeText(
      "G20 शिखर सम्मेलन 2026: मियामी में 21वाँ G20 Summit, Doral Declaration, भारत की DEEP-FAIR-FAST पहलें और प्रमुख निर्णय | MPPSC & UPSC"
    ),
    titleEn: sanitizeText(
      "G20 Summit 2026 (Miami, USA): 21st G20 Leaders' Summit, Doral Declaration, India's DEEP-FAIR-FAST Initiatives & Exam Notes | MPPSC & UPSC"
    ),
    slug: { _type: "slug", current: docSlug },
    publishedAt,
    date: "2026-12-16",
    ca_date: "2026-12-16",
    readingTime: 16,
    category: { _type: "reference", _ref: "cat-economy" },
    author: { _type: "reference", _ref: "author-aakar-ias-team" },
    tags: [
      { _type: "reference", _ref: "tag-mppsc", _key: "t-mppsc" },
      { _type: "reference", _ref: "tag-international-affairs", _key: "t-intl" },
      { _type: "reference", _ref: "tag-national-affairs", _key: "t-nat" },
      { _type: "reference", _ref: "tag-upsc", _key: "t-upsc" },
      { _type: "reference", _ref: "tag-prelims", _key: "t-prelims" },
      { _type: "reference", _ref: "tag-mains", _key: "t-mains" },
    ],
    syllabus: [
      "MPPSC Prelims Unit 8 & Unit 6 (अंतर्राष्ट्रीय समसामयिक घटनाएँ एवं वैश्विक अर्थव्यवस्था)",
      "MPPSC Mains Paper 2 Part A & Paper 3 Part A (अंतर्राष्ट्रीय संगठन, भारत की विदेश नीति एवं वैश्विक वित्तीय सुधार)",
      "UPSC CSE GS Paper 2 (Bilateral, Regional and Global Groupings: G20, BRICS, G7)",
    ],
    mppscSyllabusUnit: "Unit 8",
    featuredImage: {
      _type: "image",
      asset: { _type: "reference", _ref: coverAsset._id },
      alt: "G20 Summit 2026 Miami USA Doral Declaration and India initiatives DEEP FAIR FAST",
      caption:
        "21वाँ G20 शिखर सम्मेलन 2026 (14–15 दिसंबर 2026, मियामी, अमेरिका): Doral Declaration एवं भारत की DEEP-FAIR-FAST पहलें",
    },
    excerpt: sanitizeText(
      "G20 Summit 2026 in Hindi: 14–15 दिसंबर 2026 को मियामी (अमेरिका) में आयोजित 21वें G20 शिखर सम्मेलन का विवरण, Doral Declaration, भारत की DEEP-FAIR-FAST पहलें, 21 सदस्य देश, 2027 यूनाइटेड किंगडम की अध्यक्षता और MPPSC व UPSC हेतु महत्वपूर्ण MCQ।"
    ),
    excerptEn: sanitizeText(
      "21st G20 Summit 2026 held in Miami, Florida (14–15 Dec 2026): Complete notes on Doral Declaration, PM Modi's DEEP-FAIR-FAST initiatives, 21 members (19 countries + EU & AU), UK 2027 Presidency, and MPPSC/UPSC MCQs."
    ),
    keywords: [
      "G20 Summit 2026",
      "G20 Summit 2026 in Hindi",
      "G20 शिखर सम्मेलन 2026",
      "21st G20 Summit 2026",
      "G20 Miami Summit",
      "Doral Declaration 2026",
      "G20 DEEP FAIR FAST",
      "G20 सदस्य देश",
      "G20 की स्थापना कब हुई",
      "G20 Current Affairs 2026",
      "G20 Summit 2026 MCQ",
      "G20 2027 Presidency UK",
      "MPPSC Current Affairs 2026",
      "MPPSC International Affairs",
    ],
    sources: [
      {
        label: "भारत सरकार (PIB) – प्रधानमंत्री की G20 Summit 2026 में भागीदारी और प्रस्ताव",
        url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2350136&lang=1&reg=3",
      },
      {
        label: "भारत सरकार (PIB) – G20 DEEP, FAIR और FAST का विवरण",
        url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PMO=3&PRID=2349655&lang=1&reg=3",
      },
      {
        label: "The White House – Doral Declaration",
        url: "https://www.whitehouse.gov/presidential-actions/2026/12/doral-declaration/",
      },
      {
        label: "European Council – G20 Summit 2026: Main Results",
        url: "https://www.consilium.europa.eu/en/meetings/international-summit/2026/12/14-15/",
      },
    ],
    sections: [
      {
        _key: "sec-1-overview",
        kind: "whyInNews",
        title: "1. G20 शिखर सम्मेलन 2026: परिचय एवं एक नजर में तथ्य (Overview)",
        titleEn: "1. G20 Summit 2026 (Miami): Overview & At a Glance",
        body: [
          p(
            "s1-p1",
            "**G20 Summit 2026:** 21वाँ G20 शिखर सम्मेलन **14 और 15 दिसंबर 2026** को अमेरिका के फ्लोरिडा राज्य के **मियामी** शहर में आयोजित किया गया। इस सम्मेलन की मेजबानी अमेरिकी राष्ट्रपति डोनाल्ड ट्रंप ने की। सम्मेलन में वैश्विक आर्थिक विकास, ऊर्जा सुरक्षा, नियामकीय सुधार, व्यापार, महत्वपूर्ण खनिजों और नई तकनीकों जैसे विषयों पर चर्चा हुई।"
          ),
          p(
            "s1-p2",
            "सम्मेलन के अंत में **Doral Declaration (डोरल घोषणा-पत्र)** अपनाया गया। भारत की ओर से प्रधानमंत्री नरेंद्र मोदी ने इसमें भाग लिया और विकासशील देशों (ग्लोबल साउथ) की प्राथमिकताओं से जुड़े **G20 DEEP, FAIR और FAST** जैसे प्रमुख प्रस्ताव रखे। अन्य प्रमुख वैश्विक शिखर सम्मेलनों के लिए आप हमारे [18वाँ BRICS शिखर सम्मेलन 2026 (नई दिल्ली)](/current-affairs/18th-brics-summit-2026-new-delhi-india-chairship) तथा [G7 शिखर सम्मेलन 2026](/current-affairs/g7-summit-2026-pm-modi-outreach-session) लेख भी देख सकते हैं।"
          ),
          createTable(
            "s1-t1",
            "G20 शिखर सम्मेलन 2026: एक नजर में",
            ["महत्वपूर्ण बिंदु", "विवरण"],
            [
              ["सम्मेलन", "21वाँ G20 शिखर सम्मेलन"],
              ["आयोजन तिथि", "14–15 दिसंबर 2026"],
              ["आयोजन स्थल", "मियामी, फ्लोरिडा, अमेरिका"],
              ["मेजबान देश", "अमेरिका"],
              ["मेजबान राष्ट्रपति", "डोनाल्ड ट्रंप"],
              ["सम्मेलन का मुख्य नारा", "Unleashing Prosperity, Delivering Real Results"],
              ["प्रमुख विषय", "आर्थिक विकास, ऊर्जा सुरक्षा और नवाचार"],
              ["प्रमुख घोषणा-पत्र", "Doral Declaration"],
              ["भारत के प्रतिनिधि", "प्रधानमंत्री नरेंद्र मोदी"],
              ["आगामी अध्यक्षता", "यूनाइटेड किंगडम (2027)"],
            ]
          ),
        ],
        bodyEn: [
          p(
            "s1-en-p1",
            "**G20 Summit 2026:** The 21st G20 Leaders' Summit was held on **14–15 December 2026** in **Miami, Florida (USA)**, hosted by US President Donald Trump under the motto **“Unleashing Prosperity, Delivering Real Results”**. Prime Minister Narendra Modi represented India and championed Global South priorities through initiatives like **G20 DEEP, FAIR, and FAST**."
          ),
          p(
            "s1-en-p2",
            "Also explore our coverage of the [18th BRICS Summit 2026 (New Delhi)](/en/current-affairs/18th-brics-summit-2026-new-delhi-india-chairship) and [G7 Summit 2026](/en/current-affairs/g7-summit-2026-pm-modi-outreach-session) for complete [MPPSC Prelims Syllabus](/en/mppsc/prelims-syllabus) preparation."
          ),
          createTable(
            "s1-en-t1",
            "G20 Summit 2026: At a Glance",
            ["Key Point", "Details"],
            [
              ["Summit", "21st G20 Leaders' Summit"],
              ["Dates", "14–15 December 2026"],
              ["Venue", "Miami, Florida, USA"],
              ["Host Country & Leader", "United States (President Donald Trump)"],
              ["Theme / Motto", "Unleashing Prosperity, Delivering Real Results"],
              ["Core Pillars", "Growth & Deregulation, Energy Abundance, Innovation"],
              ["Outcome Document", "Doral Declaration"],
              ["India's Representative", "Prime Minister Narendra Modi"],
              ["Next Presidency", "United Kingdom (2027)"],
            ]
          ),
        ],
      },
      {
        _key: "sec-2-history-members",
        kind: "background",
        title: "2. G20 क्या है? स्थापना, इतिहास और 21 सदस्य (19 देश + EU + AU)",
        titleEn: "2. What is G20? History, Founding & 21 Members (19 Countries + EU + AU)",
        body: [
          p(
            "s2-p1",
            "G20 का पूरा नाम **Group of Twenty (ग्रुप ऑफ ट्वेंटी)** है। यह विश्व की प्रमुख विकसित और विकासशील अर्थव्यवस्थाओं का एक अंतरराष्ट्रीय मंच है। प्रमुख वैश्विक संगठनों की पूरी सूची के लिए हमारे [अंतर्राष्ट्रीय संगठन एवं उनके मुख्यालय](/general-awareness/international-organizations-and-their-headquarters-mppsc-upsc-notes) नोट्स पढ़ें।"
          ),
          p("s2-b1", "• स्थापना: वर्ष 1999 में (1990 के दशक के एशियाई वित्तीय संकट के बाद)।"),
          p("s2-b2", "• प्रारंभिक स्वरूप: वित्त मंत्रियों और केंद्रीय बैंक के गवर्नरों का मंच।"),
          p("s2-b3", "• पहला नेताओं का शिखर सम्मेलन: वर्ष 2008 में वॉशिंगटन डी.सी., अमेरिका में।"),
          p("s2-b4", "• स्थायी मुख्यालय: G20 का कोई स्थायी मुख्यालय या सचिवालय नहीं है; प्रत्येक वर्ष सदस्य देशों के बीच अध्यक्षता बदलती है।"),
          p("s2-h3-1", "G20 के 21 सदस्य (19 देश + 2 क्षेत्रीय संगठन)", "h3"),
          p(
            "s2-p2",
            "**19 सदस्य देश:** अर्जेंटीना, ऑस्ट्रेलिया, ब्राजील, कनाडा, चीन, फ्रांस, जर्मनी, भारत, इंडोनेशिया, इटली, जापान, मेक्सिको, रूस, सऊदी अरब, दक्षिण अफ्रीका, दक्षिण कोरिया, तुर्किये, यूनाइटेड किंगडम और संयुक्त राज्य अमेरिका।"
          ),
          p(
            "s2-p3",
            "**2 क्षेत्रीय संगठन:** यूरोपीय संघ (European Union – EU) तथा अफ्रीकी संघ (African Union – AU)।"
          ),
          p(
            "s2-bq",
            "**परीक्षा तथ्य:** वर्ष 2023 में भारत की अध्यक्षता के दौरान **अफ्रीकी संघ (AU)** को G20 का स्थायी सदस्य बनाया गया।",
            "blockquote"
          ),
        ],
        bodyEn: [
          p(
            "s2-en-p1",
            "The **G20 (Group of Twenty)** was founded in **1999** after the Asian Financial Crisis as a forum of Finance Ministers and Central Bank Governors, holding its first Leaders' Summit in **2008 in Washington, D.C.** It has **no permanent headquarters or secretariat**. Read more in our [International Organizations & Headquarters](/en/general-awareness/international-organizations-and-their-headquarters-mppsc-upsc-notes) guide."
          ),
          p("s2-en-b1", "• 19 Member Countries: Argentina, Australia, Brazil, Canada, China, France, Germany, India, Indonesia, Italy, Japan, Mexico, Russia, Saudi Arabia, South Africa, South Korea, Türkiye, United Kingdom, and United States."),
          p("s2-en-b2", "• 2 Regional Organizations: European Union (EU) and African Union (AU — inducted as a permanent member during India's 2023 Presidency)."),
        ],
      },
      {
        _key: "sec-3-themes-doral",
        kind: "keyHighlights",
        title: "3. 21वाँ G20 शिखर सम्मेलन के तीन मुख्य सत्र एवं Doral Declaration 2026",
        titleEn: "3. Three Core Themes of Miami Summit & Doral Declaration 2026",
        body: [
          p("s3-h3-1", "(i) Growth and Deregulation – आर्थिक विकास एवं नियामकीय सुधार", "h3"),
          p("s3-b1", "• व्यापार एवं MSME: व्यापार बाधाओं को कम करना, MSMEs को प्रोत्साहन, निवेश और रोजगार सृजन व वित्तीय साक्षरता बढ़ाना।"),
          p("s3-h3-2", "(ii) Energy Abundance – ऊर्जा की उपलब्धता एवं सुरक्षा", "h3"),
          p("s3-b2", "• ऊर्जा मिश्रण व खनिज: सस्ती-विश्वसनीय ऊर्जा, देशों के Energy Mix चयन के अधिकार का सम्मान, स्वच्छ खाना पकाने के साधन, महत्वपूर्ण खनिजों का पुनर्चक्रण और समुद्री मार्गों की सुरक्षा।"),
          p("s3-h3-3", "(iii) Innovation – नवाचार एवं नई तकनीक", "h3"),
          p("s3-b3", "• AI व डिजिटल बुनियादी ढाँचा: आर्टिफिशियल इंटेलिजेंस (AI) का सुरक्षित उपयोग, युवाओं का AI कौशल विकास, स्टार्टअप प्रोत्साहन और साइबर सुरक्षा।"),
          p("s3-h3-4", "4. Doral Declaration 2026 क्या है?", "h3"),
          p(
            "s3-p1",
            "Doral Declaration वर्ष 2026 के G20 शिखर सम्मेलन के अंत में अपनाया गया घोषणा-पत्र है (फ्लोरिडा के डोरल क्षेत्र के नाम पर)। इसके पाँच प्रमुख स्तंभ हैं: (1) वैश्विक आर्थिक विकास और अनावश्यक नियामकीय बाधाएं हटाना, (2) ऊर्जा सुरक्षा व स्वच्छ खाना पकाने की पहुँच, (3) महत्वपूर्ण खनिज (Critical Minerals) आपूर्ति शृंखला व पुनर्चक्रण, (4) AI व डिजिटल कौशल, और (5) आतंकवाद, साइबर अपराध व अवैध वित्तीय गतिविधियों के विरुद्ध सहयोग।"
          ),
          p(
            "s3-bq",
            "**महत्वपूर्ण स्पष्टीकरण:** यूरोपीय संघ (European Council) की आधिकारिक जानकारी के अनुसार Doral Declaration अपनाई गई, हालांकि **ब्राजील** ने घोषणा-पत्र का समर्थन नहीं किया।",
            "blockquote"
          ),
        ],
        bodyEn: [
          p("s3-en-b1", "• Session 1 (Growth & Deregulation): Reducing regulatory barriers, boosting MSMEs, private investment, and job creation."),
          p("s3-en-b2", "• Session 2 (Energy Abundance): Affordable energy, respecting national energy mixes, clean cooking, critical minerals recycling, and maritime security."),
          p("s3-en-b3", "• Session 3 (Innovation): Safe AI adoption, youth AI skilling, startup ecosystems, and cybersecurity."),
          p(
            "s3-en-p1",
            "**Doral Declaration 2026** (named after Doral, Florida) focuses on economic deregulation, energy security, critical minerals circularity, AI/digital infrastructure, and counter-terrorism/anti-illicit finance. Note that per European Council reporting, Brazil did not endorse the declaration."
          ),
        ],
      },
      {
        _key: "sec-4-india-initiatives",
        kind: "keyAspects",
        title: "4. G20 Summit 2026 में भारत की प्रमुख पहलें: DEEP, FAIR, FAST एवं अन्य प्रस्ताव",
        titleEn: "4. India's Initiatives at G20 2026: DEEP, FAIR, FAST & Global South Proposals",
        body: [
          p("s4-h3-1", "(i) G20 DEEP (Deregulation Exchange for Enterprise and Prosperity)", "h3"),
          p("s4-b1", "• उद्देश्य: विभिन्न देशों के सफल आर्थिक व नियामकीय सुधारों से जुड़े अनुभव साझा करने हेतु स्वैच्छिक डिजिटल मंच विकसित करना तथा उद्यमिता को बढ़ावा देना।"),
          p("s4-h3-2", "(ii) G20 FAIR (Fair and Accountable International Ratings)", "h3"),
          p("s4-b2", "• उद्देश्य: अंतरराष्ट्रीय क्रेडिट रेटिंग प्रणाली में पारदर्शिता व जवाबदेही लाना ताकि विकासशील देशों के लिए कर्ज लेने की लागत कम हो सके।"),
          p("s4-h3-3", "(iii) G20 FAST (Fast, Affordable and Secure Transfers Initiative)", "h3"),
          p("s4-b3", "• उद्देश्य: सीमा-पार धन हस्तांतरण (Cross-Border Remittances) की लागत कम कर भुगतान प्रक्रिया को तेज और सुरक्षित बनाना।"),
          p("s4-h3-4", "प्रधानमंत्री मोदी द्वारा रखे गए ऊर्जा और तकनीक के अतिरिक्त प्रस्ताव", "h3"),
          p("s4-b4", "• ऊर्जा सुरक्षा प्रस्ताव: Clean Cooking Partnership, Grid Equipment Supply Chain Initiative, Critical Minerals Circularity Initiative, और Seafarers Safety।"),
          p("s4-b5", "• नवाचार एवं AI प्रस्ताव: AI Compute Access Partnership (ग्लोबल साउथ के लिए), G20 Start-up Innovation Fund, AI Skilling, और Child-Safe AI।"),
          p("s4-h3-5", "G20 की अध्यक्षता: 2023 से 2027 तक के शिखर सम्मेलन", "h3"),
          createTable(
            "s4-t1",
            "G20 शिखर सम्मेलन श्रृंखला (2023–2027)",
            ["शिखर सम्मेलन", "वर्ष", "मेजबान देश", "प्रमुख जानकारी"],
            [
              ["18वाँ", "2023", "भारत", "नई दिल्ली (भारत मंडपम); थीम – वसुधैव कुटुम्बकम्; AU स्थायी सदस्य बना"],
              ["19वाँ", "2024", "ब्राजील", "रियो डी जेनेरियो; थीम – Building a Just World and a Sustainable Planet"],
              ["20वाँ", "2025", "दक्षिण अफ्रीका", "जोहान्सबर्ग; अफ्रीकी महाद्वीप पर पहला G20 सम्मेलन"],
              ["21वाँ", "2026", "अमेरिका", "मियामी; Doral Declaration; भारत की DEEP-FAIR-FAST पहलें"],
              ["22वाँ (आगामी)", "2027", "यूनाइटेड किंगडम", "2027 की आगामी अध्यक्षता UK को सौंपी गई"],
            ]
          ),
        ],
        bodyEn: [
          p("s4-en-b1", "• G20 DEEP (Deregulation Exchange for Enterprise and Prosperity): Voluntary digital platform to share successful regulatory reform experiences."),
          p("s4-en-b2", "• G20 FAIR (Fair and Accountable International Ratings): Enhances transparency and fairness in sovereign credit ratings for developing nations."),
          p("s4-en-b3", "• G20 FAST (Fast, Affordable and Secure Transfers Initiative): Lowers cross-border remittance costs and speeds up secure digital transfers."),
          p("s4-en-b4", "• Additional Energy & Tech Proposals: Clean Cooking Partnership, Grid Equipment Supply Chain Initiative, Critical Minerals Circularity Initiative, Seafarers Safety, AI Compute Access Partnership, G20 Start-up Innovation Fund, AI Skilling, and Child-Safe AI."),
          createTable(
            "s4-en-t1",
            "G20 Summits & Presidencies (2023–2027)",
            ["Edition", "Year", "Host Country", "Key Highlight"],
            [
              ["18th", "2023", "India", "New Delhi; Vasudhaiva Kutumbakam; African Union inducted"],
              ["19th", "2024", "Brazil", "Rio de Janeiro; Building a Just World and a Sustainable Planet"],
              ["20th", "2025", "South Africa", "Johannesburg; First G20 Summit in Africa"],
              ["21st", "2026", "USA", "Miami; Doral Declaration; India's DEEP, FAIR, FAST"],
              ["22nd (Next)", "2027", "United Kingdom", "Upcoming 2027 G20 Presidency"],
            ]
          ),
        ],
      },
      {
        _key: "sec-5-exam-facts",
        kind: "prelimsPoint",
        title: "5. MPPSC और UPSC परीक्षा के लिए महत्वपूर्ण तथ्य एवं निष्कर्ष",
        titleEn: "5. MPPSC & UPSC Quick Revision Table & Conclusion",
        body: [
          createTable(
            "s5-t1",
            "MPPSC व अन्य प्रतियोगी परीक्षाओं के लिए त्वरित सारणी",
            ["प्रश्न का आधार", "महत्वपूर्ण तथ्य"],
            [
              ["G20 की स्थापना", "1999"],
              ["पहला नेताओं का शिखर सम्मेलन", "2008 (वॉशिंगटन डी.सी., अमेरिका)"],
              ["G20 के कुल सदस्य", "21 (19 देश + EU + AU)"],
              ["अफ्रीकी संघ को स्थायी सदस्यता", "2023 (भारत की अध्यक्षता में)"],
              ["2026 सम्मेलन का स्थल व तिथि", "मियामी, फ्लोरिडा (14–15 दिसंबर 2026)"],
              ["2026 का घोषणा-पत्र", "Doral Declaration"],
              ["2027 की अध्यक्षता", "यूनाइटेड किंगडम"],
              ["भारत की प्रमुख पहलें", "DEEP, FAIR और FAST"],
            ]
          ),
          p(
            "s5-p1",
            "**निष्कर्ष:** G20 Summit 2026 ने वैश्विक आर्थिक विकास, ऊर्जा सुरक्षा और तकनीकी नवाचार को सहयोग के केंद्र में रखा। MPPSC व UPSC अभ्यर्थियों के लिए DEEP, FAIR, FAST, Doral Declaration और 2027 की UK अध्यक्षता के तथ्य अत्यंत महत्वपूर्ण हैं। अधिक परीक्षा सामग्री के लिए हमारे [MPPSC करंट अफेयर्स हब](/mppsc-current-affairs), [MPPSC Prelims सिलेबस](/mppsc/prelims-syllabus) और [MPPSC नोट्स](/mppsc-notes) देखें।"
          ),
        ],
        bodyEn: [
          createTable(
            "s5-en-t1",
            "Quick Revision Table for MPPSC & UPSC",
            ["Topic", "Key Fact"],
            [
              ["G20 Founded", "1999 (First Leaders' Summit: 2008, Washington D.C.)"],
              ["Total Members", "21 (19 Countries + EU + African Union)"],
              ["2026 Venue & Dates", "Miami, Florida (14–15 December 2026)"],
              ["Outcome Document", "Doral Declaration"],
              ["2027 Presidency", "United Kingdom"],
              ["India's Flagship Initiatives", "G20 DEEP, G20 FAIR, G20 FAST"],
            ]
          ),
          p(
            "s5-en-p1",
            "**Conclusion:** Explore more global summits and exam notes on our [MPPSC Current Affairs Hub](/en/mppsc-current-affairs) and [MPPSC Mains Syllabus](/en/mppsc/mains-syllabus)."
          ),
        ],
      },
    ],
    faqs: [
      {
        question: "G20 शिखर सम्मेलन 2026 कहाँ आयोजित किया गया?",
        questionEn: "Where was the G20 Summit 2026 held?",
        answer: "21वाँ G20 शिखर सम्मेलन 14–15 दिसंबर 2026 को अमेरिका के फ्लोरिडा राज्य के मियामी शहर में आयोजित किया गया।",
        answerEn: "The 21st G20 Summit was held on 14–15 December 2026 in Miami, Florida, USA.",
      },
      {
        question: "वर्ष 2026 में G20 की अध्यक्षता किस देश के पास थी?",
        questionEn: "Which country held the G20 Presidency in 2026?",
        answer: "वर्ष 2026 में G20 की अध्यक्षता संयुक्त राज्य अमेरिका के पास थी।",
        answerEn: "The United States held the G20 Presidency in 2026.",
      },
      {
        question: "G20 Summit 2026 का मुख्य नारा क्या था?",
        questionEn: "What was the motto of G20 Summit 2026?",
        answer: "G20 Summit 2026 का मुख्य नारा 'Unleashing Prosperity, Delivering Real Results' था।",
        answerEn: "The motto of G20 Summit 2026 was 'Unleashing Prosperity, Delivering Real Results'.",
      },
      {
        question: "G20 Summit 2026 में कौन-सा घोषणा-पत्र अपनाया गया?",
        questionEn: "Which declaration was adopted at G20 Summit 2026?",
        answer: "सम्मेलन के अंत में Doral Declaration (डोरल घोषणा-पत्र) अपनाया गया, हालांकि ब्राजील ने इसका समर्थन नहीं किया।",
        answerEn: "The Doral Declaration was adopted at the conclusion of the summit, though Brazil did not endorse it.",
      },
      {
        question: "G20 की स्थापना कब हुई थी?",
        questionEn: "When was the G20 founded?",
        answer: "G20 की स्थापना वर्ष 1999 में 1990 के दशक के एशियाई वित्तीय संकट के बाद की गई थी।",
        answerEn: "The G20 was founded in 1999 following the Asian Financial Crisis of the late 1990s.",
      },
      {
        question: "G20 का पहला नेताओं का शिखर सम्मेलन कब और कहाँ आयोजित हुआ था?",
        questionEn: "When and where was the first G20 Leaders' Summit held?",
        answer: "G20 का पहला नेताओं का शिखर सम्मेलन वर्ष 2008 में वॉशिंगटन डी.सी., अमेरिका में आयोजित हुआ था।",
        answerEn: "The first G20 Leaders' Summit took place in 2008 in Washington, D.C., USA.",
      },
      {
        question: "G20 में कुल कितने सदस्य हैं?",
        questionEn: "How many members are in the G20?",
        answer: "G20 में कुल 21 सदस्य हैं, जिनमें 19 देश और 2 क्षेत्रीय संगठन (यूरोपीय संघ एवं अफ्रीकी संघ) शामिल हैं।",
        answerEn: "The G20 has 21 members: 19 countries plus 2 regional organizations (the European Union and the African Union).",
      },
      {
        question: "अफ्रीकी संघ को G20 का स्थायी सदस्य कब बनाया गया?",
        questionEn: "When did the African Union become a permanent member of the G20?",
        answer: "वर्ष 2023 में भारत की अध्यक्षता के दौरान नई दिल्ली शिखर सम्मेलन में अफ्रीकी संघ (AU) को G20 का स्थायी सदस्य बनाया गया।",
        answerEn: "The African Union became a permanent member in 2023 during India's G20 Presidency at the New Delhi Summit.",
      },
      {
        question: "G20 DEEP, FAIR और FAST का प्रस्ताव किसने रखा?",
        questionEn: "Who proposed the G20 DEEP, FAIR, and FAST initiatives?",
        answer: "प्रधानमंत्री नरेंद्र मोदी ने 2026 के मियामी G20 शिखर सम्मेलन में भारत की ओर से DEEP, FAIR और FAST पहलें प्रस्तुत कीं।",
        answerEn: "Prime Minister Narendra Modi proposed G20 DEEP, FAIR, and FAST at the 2026 Miami G20 Summit.",
      },
      {
        question: "वर्ष 2027 में G20 की अध्यक्षता किस देश के पास होगी?",
        questionEn: "Which country will hold the G20 Presidency in 2027?",
        answer: "वर्ष 2027 में 22वें G20 शिखर सम्मेलन की अध्यक्षता यूनाइटेड किंगडम (UK) के पास होगी।",
        answerEn: "The United Kingdom will hold the G20 Presidency in 2027 for the 22nd G20 Summit.",
      },
    ],
    mcqs: [
      {
        question: "21वाँ G20 शिखर सम्मेलन 2026 किस शहर में आयोजित किया गया?",
        questionEn: "In which city was the 21st G20 Summit 2026 held?",
        options: ["वॉशिंगटन डी.सी.", "न्यूयॉर्क", "मियामी", "लॉस एंजिल्स"],
        optionsEn: ["Washington, D.C.", "New York", "Miami", "Los Angeles"],
        correctIndex: 2,
        explanation: "21वाँ G20 शिखर सम्मेलन 14–15 दिसंबर 2026 को मियामी, फ्लोरिडा (अमेरिका) में आयोजित हुआ।",
        explanationEn: "The 21st G20 Summit took place in Miami, Florida (USA) on 14–15 December 2026.",
      },
      {
        question: "G20 की स्थापना किस वर्ष हुई थी?",
        questionEn: "In which year was the G20 founded?",
        options: ["1991", "1995", "1999", "2008"],
        optionsEn: ["1991", "1995", "1999", "2008"],
        correctIndex: 2,
        explanation: "G20 की स्थापना 1999 में हुई थी, जबकि पहला नेताओं का शिखर सम्मेलन 2008 में हुआ।",
        explanationEn: "G20 was established in 1999; the first Leaders' Summit was held in 2008.",
      },
      {
        question: "अफ्रीकी संघ को G20 का स्थायी सदस्य किस वर्ष बनाया गया?",
        questionEn: "In which year was the African Union inducted as a permanent member of G20?",
        options: ["2020", "2021", "2022", "2023"],
        optionsEn: ["2020", "2021", "2022", "2023"],
        correctIndex: 3,
        explanation: "2023 में भारत की G20 अध्यक्षता के दौरान अफ्रीकी संघ को स्थायी सदस्य बनाया गया।",
        explanationEn: "The African Union was admitted as a permanent member in 2023 during India's Presidency.",
      },
      {
        question: "G20 Summit 2026 के अंत में कौन-सा घोषणा-पत्र अपनाया गया?",
        questionEn: "Which declaration was adopted at the conclusion of G20 Summit 2026?",
        options: ["नई दिल्ली घोषणा-पत्र", "रियो घोषणा-पत्र", "जोहान्सबर्ग घोषणा-पत्र", "डोरल घोषणा-पत्र"],
        optionsEn: ["New Delhi Declaration", "Rio Declaration", "Johannesburg Declaration", "Doral Declaration"],
        correctIndex: 3,
        explanation: "मियामी G20 शिखर सम्मेलन 2026 के अंत में Doral Declaration अपनाया गया।",
        explanationEn: "The Doral Declaration was adopted at the 2026 Miami G20 Summit.",
      },
      {
        question: "G20 FAST पहल का प्रमुख उद्देश्य क्या है?",
        questionEn: "What is the primary objective of India's G20 FAST initiative?",
        options: [
          "ऊर्जा उत्पादन बढ़ाना",
          "सीमा-पार धन हस्तांतरण को तेज, सस्ता और सुरक्षित बनाना",
          "कृषि उत्पादन बढ़ाना",
          "जलवायु परिवर्तन पर शोध करना",
        ],
        optionsEn: [
          "Increasing energy production",
          "Making cross-border remittances fast, affordable, and secure",
          "Boosting agricultural output",
          "Climate change research",
        ],
        correctIndex: 1,
        explanation: "G20 FAST (Fast, Affordable and Secure Transfers Initiative) का उद्देश्य सीमा-पार धन हस्तांतरण (Remittances) को तेज, सस्ता व सुरक्षित बनाना है।",
        explanationEn: "G20 FAST stands for Fast, Affordable and Secure Transfers Initiative, targeting cross-border remittances.",
      },
      {
        question: "वर्ष 2027 में होने वाले 22वें G20 शिखर सम्मेलन की अध्यक्षता किस देश को सौंपी गई है?",
        questionEn: "Which country holds the Presidency for the 22nd G20 Summit in 2027?",
        options: ["जापान", "जर्मनी", "यूनाइटेड किंगडम", "ऑस्ट्रेलिया"],
        optionsEn: ["Japan", "Germany", "United Kingdom", "Australia"],
        correctIndex: 2,
        explanation: "2026 के मियामी सम्मेलन के बाद 2027 की G20 अध्यक्षता यूनाइटेड किंगडम (UK) को सौंपी गई है।",
        explanationEn: "Following the 2026 Miami Summit, the United Kingdom holds the 2027 G20 Presidency.",
      },
      {
        question: "प्रधानमंत्री नरेंद्र मोदी द्वारा प्रस्तुत 'G20 FAIR' पहल का संबंध किस क्षेत्र से है?",
        questionEn: "India's 'G20 FAIR' initiative proposed at G20 Summit 2026 relates to which area?",
        options: [
          "अंतरराष्ट्रीय क्रेडिट रेटिंग में पारदर्शिता और जवाबदेही",
          "समुद्री व्यापार कर",
          "अंतरिक्ष मलबा प्रबंधन",
          "पारंपरिक चिकित्सा मानकीकरण",
        ],
        optionsEn: [
          "Transparency and accountability in international credit ratings",
          "Maritime trade tariffs",
          "Space debris management",
          "Traditional medicine standardization",
        ],
        correctIndex: 0,
        explanation: "G20 FAIR (Fair and Accountable International Ratings) का उद्देश्य अंतरराष्ट्रीय क्रेडिट रेटिंग प्रणाली में पारदर्शिता लाना है।",
        explanationEn: "G20 FAIR stands for Fair and Accountable International Ratings, aiming to make sovereign credit ratings fairer.",
      },
      {
        question: "अफ्रीकी महाद्वीप पर आयोजित पहला G20 शिखर सम्मेलन (20वां सम्मेलन, 2025) किस शहर में हुआ था?",
        questionEn: "In which city was the first-ever G20 Summit on the African continent (20th Summit, 2025) held?",
        options: ["नैरोबी", "काहिरा", "जोहान्सबर्ग", "केप टाउन"],
        optionsEn: ["Nairobi", "Cairo", "Johannesburg", "Cape Town"],
        correctIndex: 2,
        explanation: "20वाँ G20 शिखर सम्मेलन 22–23 नवंबर 2025 को जोहान्सबर्ग, दक्षिण अफ्रीका में आयोजित हुआ था, जो अफ्रीकी महाद्वीप पर पहला G20 सम्मेलन था।",
        explanationEn: "The 20th G20 Summit was held in Johannesburg, South Africa in November 2025 — the first G20 Summit in Africa.",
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

  console.log("🔗 Updating reciprocal backlink on ca-g7-summit-2026-modi-outreach-session...");
  try {
    await client
      .patch("ca-g7-summit-2026-modi-outreach-session")
      .set({ nextArticle: { _type: "reference", _ref: "ca-g20-summit-2026" } })
      .commit();
    console.log("✅ Linked ca-g7-summit-2026-modi-outreach-session -> ca-g20-summit-2026");
  } catch (err) {
    console.warn("⚠️ Could not patch ca-g7-summit-2026-modi-outreach-session:", err);
  }

  console.log("🎉 Done! G20 Summit 2026 published to Sanity CMS.");
}

main().catch((err) => {
  console.error("❌ Fatal error:", err);
  process.exit(1);
});
