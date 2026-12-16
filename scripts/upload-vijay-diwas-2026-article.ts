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
  console.log("🚀 Starting upload for 'Vijay Diwas 2026'...");

  const imagePaths = {
    cover: path.resolve(process.cwd(), "public/images/blog/vijay-diwas-2026-cover.jpg"),
    forces: path.resolve(process.cwd(), "public/images/blog/1971-india-pakistan-war-forces.jpg"),
  };

  for (const [k, filePath] of Object.entries(imagePaths)) {
    if (!fs.existsSync(filePath)) {
      console.error(`❌ Missing image (${k}): ${filePath}`);
      process.exit(1);
    }
  }

  console.log("📸 Uploading images to Sanity...");
  const coverAsset = await client.assets.upload("image", fs.createReadStream(imagePaths.cover), {
    filename: "vijay-diwas-2026-cover.jpg",
    contentType: "image/jpeg",
  });
  const forcesAsset = await client.assets.upload("image", fs.createReadStream(imagePaths.forces), {
    filename: "1971-india-pakistan-war.jpg",
    contentType: "image/jpeg",
  });
  console.log("✔ Uploaded 2 image assets:", coverAsset._id, forcesAsset._id);

  const docSlug = "vijay-diwas-2026-history-importance-1971-war";
  const publishedAt = "2026-12-16T07:30:00Z";

  const targetDocIds = [
    { docId: "ca-vijay-diwas-2026", type: "currentAffairs", nextRef: "ca-kargil-vijay-diwas-2026" },
    { docId: "gk-vijay-diwas-2026", type: "staticGk", nextRef: "ca-kargil-vijay-diwas-2026" },
  ];

  const basePayload = {
    title: sanitizeText(
      "विजय दिवस 2026: इतिहास, महत्व, 1971 का भारत-पाकिस्तान युद्ध और आत्मसमर्पण की पूरी कहानी | MPPSC & UPSC"
    ),
    titleEn: sanitizeText(
      "Vijay Diwas 2026: History, Significance, 1971 India-Pakistan War & 93,000 Surrender | MPPSC & UPSC"
    ),
    slug: { _type: "slug", current: docSlug },
    publishedAt,
    date: "2026-12-16",
    ca_date: "2026-12-16",
    readingTime: 14,
    category: { _type: "reference", _ref: "cat-history" },
    author: { _type: "reference", _ref: "author-aakar-ias-team" },
    tags: [
      { _type: "reference", _ref: "tag-mppsc", _key: "t-mppsc" },
      { _type: "reference", _ref: "tag-important-days", _key: "t-impdays" },
      { _type: "reference", _ref: "tag-national-affairs", _key: "t-nat" },
      { _type: "reference", _ref: "tag-international-affairs", _key: "t-intl" },
      { _type: "reference", _ref: "tag-upsc", _key: "t-upsc" },
      { _type: "reference", _ref: "tag-prelims", _key: "t-prelims" },
      { _type: "reference", _ref: "tag-mains", _key: "t-mains" },
    ],
    syllabus: [
      "MPPSC Prelims Unit 1 & Unit 8 (आधुनिक भारतीय इतिहास एवं महत्वपूर्ण दिवस / समसामयिकी)",
      "MPPSC Mains Paper 1 Part A (स्वातंत्र्योत्तर भारत का सुदृढ़ीकरण एवं 1971 का युद्ध)",
      "UPSC CSE GS Paper 1 & 2 (Post-Independence India & India-Bangladesh Relations)",
    ],
    mppscSyllabusUnit: "Unit 1",
    featuredImage: {
      _type: "image",
      asset: { _type: "reference", _ref: coverAsset._id },
      alt: "विजय दिवस 2026 राष्ट्रीय समर स्मारक — 1971 भारत-पाकिस्तान युद्ध की 55वीं वर्षगाँठ",
      caption:
        "विजय दिवस 2026 (16 दिसंबर 2026): 1971 के भारत-पाकिस्तान युद्ध में ऐतिहासिक विजय की 55वीं वर्षगाँठ",
    },
    excerpt: sanitizeText(
      "विजय दिवस 2026 कब मनाया जाता है? जानिए 16 दिसंबर 1971 के भारत-पाकिस्तान युद्ध का इतिहास, 93,000 सैनिकों का आत्मसमर्पण (Instrument of Surrender), ऑपरेशन ट्राइडेंट, बांग्लादेश की स्वतंत्रता और MPPSC परीक्षा के महत्वपूर्ण प्रश्न।"
    ),
    excerptEn: sanitizeText(
      "When and why is Vijay Diwas 2026 (55th Anniversary) celebrated? Learn the complete history of the 1971 India-Pakistan War, Dhaka Instrument of Surrender of ~93,000 Pakistani troops, Operation Trident, Bangladesh liberation, and MPPSC/UPSC notes."
    ),
    keywords: [
      "विजय दिवस 2026",
      "Vijay Diwas 2026",
      "Vijay Diwas 2026 in Hindi",
      "विजय दिवस कब मनाया जाता है",
      "16 दिसंबर 1971 का इतिहास",
      "1971 भारत-पाकिस्तान युद्ध",
      "1971 India Pakistan War",
      "विजय दिवस का महत्व",
      "Instrument of Surrender 1971",
      "बांग्लादेश की स्वतंत्रता",
      "1971 युद्ध में 93000 सैनिकों का आत्मसमर्पण",
      "Operation Trident 1971",
      "Mukti Bahini 1971",
      "Sam Manekshaw Jagjit Singh Aurora",
      "Vijay Diwas 55th Anniversary 2026",
      "MPPSC Current Affairs 2026",
      "Important Days December 16 MPPSC",
    ],
    sources: [
      {
        label: "रक्षा मंत्रालय (PIB) – 1971 युद्ध और आत्मसमर्पण का विवरण",
        url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1782159&lang=1&reg=48",
      },
      {
        label: "आकाशवाणी (News On Air) – विजय दिवस 2026 रिपोर्ट",
        url: "https://newsonair.gov.in/nation-celebrates-vijay-diwas-pays-tribute-to-soldiers-who-secured-indias-victory-in-1971-war/",
      },
      {
        label: "The Indian Express – 1971 युद्ध का इतिहास और विश्लेषण",
        url: "https://indianexpress.com/article/explained/explained-history/vijay-diwas-1971-war-india-pakistan-bangladesh-9070725/lite/",
      },
    ],
    sections: [
      {
        _key: "sec-1-overview",
        kind: "whyInNews",
        title: "1. विजय दिवस 2026: परिचय, महत्व एवं एक नजर में तथ्य (Overview)",
        titleEn: "1. Vijay Diwas 2026: Overview, Significance & Quick Facts",
        body: [
          p(
            "s1-p1",
            "**विजय दिवस 2026 (Vijay Diwas 2026):** भारत में प्रत्येक वर्ष **16 दिसंबर** को विजय दिवस मनाया जाता है। यह दिन वर्ष 1971 के भारत-पाकिस्तान युद्ध में भारतीय सशस्त्र बलों की ऐतिहासिक विजय, सैनिकों के अदम्य साहस और सर्वोच्च बलिदान की याद दिलाता है। इसी युद्ध के परिणामस्वरूप पूर्वी पाकिस्तान स्वतंत्र होकर बांग्लादेश बना। वर्ष 2026 में भारत 1971 की इस ऐतिहासिक जीत की **55वीं वर्षगाँठ** मना रहा है।"
          ),
          p(
            "s1-p2",
            "विजय दिवस केवल एक सैन्य जीत का उत्सव नहीं है, बल्कि यह भारतीय सेना, नौसेना, वायुसेना और मुक्ति वाहिनी के संयुक्त प्रयासों, रणनीतिक कौशल तथा मानवीय साहस का प्रतीक भी है। प्रतियोगी परीक्षाओं की दृष्टि से यह दिन [MPPSC Prelims सिलेबस (Unit 1 एवं Unit 8)](/mppsc/prelims-syllabus), [MPPSC Mains Paper 1](/mppsc/mains-syllabus) और [महत्वपूर्ण राष्ट्रीय एवं अंतर्राष्ट्रीय दिवस](/important-days) का प्रमुख विषय है।"
          ),
          createTable(
            "s1-t1",
            "विजय दिवस 2026: एक नजर में महत्वपूर्ण तथ्य",
            ["विवरण", "जानकारी"],
            [
              ["विजय दिवस", "16 दिसंबर"],
              ["विजय दिवस 2026", "बुधवार, 16 दिसंबर 2026"],
              ["संबंधित युद्ध", "1971 का भारत-पाकिस्तान युद्ध"],
              ["युद्ध का निर्णायक दिन", "16 दिसंबर 1971"],
              ["आत्मसमर्पण का स्थान", "ढाका, पूर्वी पाकिस्तान (वर्तमान बांग्लादेश)"],
              ["पाकिस्तानी कमांडर", "लेफ्टिनेंट जनरल ए.ए.के. नियाज़ी"],
              ["भारतीय कमांडर", "लेफ्टिनेंट जनरल जगजीत सिंह अरोड़ा"],
              ["आत्मसमर्पण करने वाले सैनिक एवं संबंधित कर्मी", "लगभग 93,000"],
              ["युद्ध का प्रमुख परिणाम", "बांग्लादेश का स्वतंत्र राष्ट्र के रूप में उदय"],
              ["2026 में वर्षगाँठ", "55वीं"],
            ]
          ),
          p("s1-h3", "विजय दिवस क्यों मनाया जाता है?", "h3"),
          p(
            "s1-p3",
            "16 दिसंबर 1971 को ढाका में पाकिस्तानी सेना की पूर्वी कमान ने भारतीय और बांग्लादेशी संयुक्त सेनाओं के सामने आत्मसमर्पण किया था। इस घटना ने पूर्वी मोर्चे पर युद्ध का निर्णायक अंत किया और बांग्लादेश की स्वतंत्रता का मार्ग प्रशस्त किया। भारत सरकार के रक्षा मंत्रालय के अनुसार, इस युद्ध में लगभग **93,000** पाकिस्तानी सैनिकों और संबंधित कर्मियों ने आत्मसमर्पण किया था। इसे द्वितीय विश्व युद्ध के बाद के सबसे बड़े सैन्य आत्मसमर्पणों में गिना जाता है।"
          ),
        ],
        bodyEn: [
          p(
            "s1-en-p1",
            "**Vijay Diwas 2026:** Observed annually on **16 December** across India, Vijay Diwas commemorates the historic victory of the Indian Armed Forces in the 1971 India-Pakistan War, which led to the liberation of East Pakistan as the independent nation of Bangladesh. In 2026, India marks the **55th anniversary** of this landmark triumph."
          ),
          p(
            "s1-en-p2",
            "Beyond a military triumph, Vijay Diwas symbolizes joint coordination among the Indian Army, Navy, Air Force, and Mukti Bahini. For aspirants preparing for [MPPSC Prelims Syllabus (Unit 1 & Unit 8)](/en/mppsc/prelims-syllabus), [MPPSC Mains](/en/mppsc/mains-syllabus), and [Important Days](/en/important-days), this topic is essential."
          ),
          createTable(
            "s1-en-t1",
            "Vijay Diwas 2026: Key Facts at a Glance",
            ["Particulars", "Details"],
            [
              ["Vijay Diwas", "16 December"],
              ["Vijay Diwas 2026", "Wednesday, 16 December 2026"],
              ["Related War", "1971 India-Pakistan War"],
              ["Decisive Day", "16 December 1971"],
              ["Place of Surrender", "Dhaka, East Pakistan (now Bangladesh)"],
              ["Pakistani Commander", "Lt. Gen. A.A.K. Niazi"],
              ["Indian Commander", "Lt. Gen. Jagjit Singh Aurora"],
              ["Surrendering Personnel", "Approx. 93,000 troops & personnel"],
              ["Major Outcome", "Emergence of Bangladesh as an independent nation"],
              ["Anniversary in 2026", "55th Anniversary"],
            ]
          ),
          p("s1-en-h3", "Why is Vijay Diwas Celebrated?", "h3"),
          p(
            "s1-en-p3",
            "On 16 December 1971, the Eastern Command of the Pakistan Armed Forces surrendered before the joint Indian and Bangladeshi forces in Dhaka. According to the Ministry of Defence, roughly **93,000** Pakistani troops and personnel surrendered — counted among the largest military surrenders since World War II."
          ),
        ],
      },
      {
        _key: "sec-2-background",
        kind: "background",
        title: "2. 1971 के भारत-पाकिस्तान युद्ध की ऐतिहासिक पृष्ठभूमि एवं मुक्ति वाहिनी",
        titleEn: "2. Historical Background of the 1971 War & Mukti Bahini",
        body: [
          p(
            "s2-p1",
            "1971 के युद्ध की पृष्ठभूमि केवल भारत और पाकिस्तान के बीच सीमा विवाद तक सीमित नहीं थी। इसकी जड़ें पूर्वी और पश्चिमी पाकिस्तान के बीच लंबे समय से चले आ रहे राजनीतिक, भाषाई, आर्थिक और सांस्कृतिक असंतोष में थीं। 1947 में विभाजन के बाद पाकिस्तान दो हिस्सों में बँटा था:"
          ),
          p("s2-b1", "• पश्चिमी पाकिस्तान: वर्तमान पाकिस्तान का मुख्य भूभाग।"),
          p("s2-b2", "• पूर्वी पाकिस्तान: वर्तमान बांग्लादेश (दोनों के बीच लगभग 1,600 किलोमीटर का भारतीय भूभाग था)।"),
          p("s2-h3-1", "1970 के आम चुनाव और राजनीतिक संकट", "h3"),
          p(
            "s2-p2",
            "वर्ष 1970 में पाकिस्तान में आम चुनाव हुए। शेख मुजीबुर रहमान के नेतृत्व वाली **अवामी लीग** ने राष्ट्रीय विधानसभा में बहुमत प्राप्त किया। इसके बावजूद पश्चिमी पाकिस्तान के राजनीतिक और सैन्य नेतृत्व ने सत्ता हस्तांतरण में बाधा उत्पन्न की, जिससे पूर्वी पाकिस्तान में जन-आंदोलन तेज हो गया।"
          ),
          p("s2-h3-2", "ऑपरेशन सर्चलाइट: 25 मार्च 1971", "h3"),
          p(
            "s2-p3",
            "25 मार्च 1971 को पाकिस्तानी सेना ने पूर्वी पाकिस्तान में बंगाली राष्ट्रवादी आंदोलन को दबाने के लिए **ऑपरेशन सर्चलाइट (Operation Searchlight)** शुरू किया। बड़े पैमाने पर हुई हिंसा के कारण लाखों लोग भारत के सीमावर्ती राज्यों में शरण लेने को मजबूर हुए और भारत के सामने गंभीर मानवीय एवं शरणार्थी संकट उत्पन्न हो गया।"
          ),
          p("s2-h3-3", "मुक्ति वाहिनी का गठन और भूमिका", "h3"),
          p(
            "s2-p4",
            "पाकिस्तानी सैन्य कार्रवाई के विरोध में **मुक्ति वाहिनी (Mukti Bahini)** एक प्रमुख प्रतिरोध बल के रूप में उभरी। मुक्ति वाहिनी ने गुरिल्ला युद्ध और प्रतिरोध अभियानों में महत्वपूर्ण भूमिका निभाई तथा भारत ने मुक्ति वाहिनी को प्रशिक्षण और सहायता प्रदान की।"
          ),
        ],
        bodyEn: [
          p(
            "s2-en-p1",
            "The roots of the 1971 war lay in deep political, linguistic, economic, and cultural grievances between West Pakistan and East Pakistan (separated by ~1,600 km of Indian territory)."
          ),
          p("s2-en-b1", "• 1970 General Elections: Sheikh Mujibur Rahman's Awami League won a clear majority in the National Assembly, yet West Pakistan's leadership blocked the transfer of power."),
          p("s2-en-b2", "• Operation Searchlight (25 March 1971): The Pakistan Army launched a brutal crackdown in East Pakistan, triggering mass violence and an unprecedented refugee crisis in India's border states."),
          p("s2-en-b3", "• Role of Mukti Bahini: Bengali resistance fighters formed the Mukti Bahini, conducting guerrilla operations with training and strategic support from India."),
        ],
      },
      {
        _key: "sec-3-war-forces",
        kind: "keyHighlights",
        title: "3. 1971 का युद्ध, भारतीय सशस्त्र बलों की भूमिका एवं महत्वपूर्ण सैन्य ऑपरेशन",
        titleEn: "3. The 1971 War, Role of Indian Armed Forces & Key Military Operations",
        body: [
          p(
            "s3-p1",
            "**3 दिसंबर 1971** को पाकिस्तान ने भारतीय वायुसेना के कई हवाई अड्डों पर पूर्व-नियोजित हवाई हमले किए। इसके बाद भारत ने सैन्य कार्रवाई के माध्यम से जवाब दिया और युद्ध पूर्वी तथा पश्चिमी दोनों मोर्चों पर फैल गया। यह युद्ध लगभग **13 दिनों** तक चला और 16 दिसंबर 1971 को ढाका में आत्मसमर्पण के साथ पूर्वी मोर्चे पर समाप्त हुआ।"
          ),
          createImage(
            "s3-img",
            forcesAsset._id,
            "1971 भारत-पाकिस्तान युद्ध में भारतीय सशस्त्र बल — थल सेना, नौसेना एवं वायुसेना",
            "1971 के युद्ध में भारतीय थल सेना, नौसेना और वायुसेना के संयुक्त अभियान ने 13 दिनों में ऐतिहासिक विजय दिलाई"
          ),
          p("s3-h3-1", "1. भारतीय थल सेना (Indian Army)", "h3"),
          p("s3-b1", "• दोहरे मोर्चे पर अभियान: पूर्वी और पश्चिमी दोनों मोर्चों पर सैन्य अभियान चलाए और पश्चिमी भारतीय क्षेत्र की सुरक्षा की।"),
          p("s3-b2", "• ढाका की ओर बढ़त: मुक्ति वाहिनी के सहयोग से पूर्वी पाकिस्तान में आगे बढ़कर ढाका में पाकिस्तानी सैन्य ठिकानों को घेरा।"),
          p("s3-h3-2", "2. भारतीय नौसेना (Indian Navy)", "h3"),
          p("s3-b3", "• कराची पर हमला: ऑपरेशन ट्राइडेंट (4 दिसंबर 1971) और ऑपरेशन पाइथन के माध्यम से कराची बंदरगाह पर निर्णायक हमले किए।"),
          p("s3-b4", "• समुद्री नाकेबंदी: पूर्वी पाकिस्तान की समुद्री नाकेबंदी कर पाकिस्तान की आपूर्ति क्षमता को पूरी तरह बाधित किया।"),
          p("s3-h3-3", "3. भारतीय वायुसेना (Indian Air Force)", "h3"),
          p("s3-b5", "• हवाई वर्चस्व: पूर्वी और पश्चिमी मोर्चों पर हवाई अभियान चलाकर थल सेना को त्वरित हवाई सहायता प्रदान की।"),
          p("s3-h3-4", "1971 के युद्ध से जुड़े महत्वपूर्ण सैन्य ऑपरेशन", "h3"),
          createTable(
            "s3-t1",
            "1971 युद्ध के प्रमुख सैन्य अभियान",
            ["सैन्य अभियान", "संबंधित क्षेत्र/महत्व"],
            [
              ["ऑपरेशन ट्राइडेंट", "कराची बंदरगाह पर भारतीय नौसेना का हमला (4 दिसंबर 1971)"],
              ["ऑपरेशन पाइथन", "कराची पर भारतीय नौसेना की अगली महत्वपूर्ण कार्रवाई"],
              ["ऑपरेशन सर्चलाइट", "पूर्वी पाकिस्तान में पाकिस्तानी सेना की दमनकारी कार्रवाई (25 मार्च 1971)"],
              ["ऑपरेशन कैक्टस लिली", "पूर्वी मोर्चे पर भारतीय सैन्य अभियान (मेघना हेली-ब्रिज ऑपरेशन)"],
            ]
          ),
          p(
            "s3-bq",
            "**परीक्षा के लिए विशेष तथ्य:** भारतीय नौसेना का **ऑपरेशन ट्राइडेंट 4 दिसंबर 1971** को शुरू किया गया था। इसी ऐतिहासिक कार्रवाई की याद में भारत में प्रत्येक वर्ष **4 दिसंबर को भारतीय नौसेना दिवस (Indian Navy Day)** मनाया जाता है।",
            "blockquote"
          ),
        ],
        bodyEn: [
          p(
            "s3-en-p1",
            "On **3 December 1971**, Pakistan launched pre-emptive air strikes on several Indian airbases. India responded across both the Eastern and Western fronts in a decisive **13-day war** that ended with the surrender in Dhaka on 16 December 1971."
          ),
          createImage(
            "s3-en-img",
            forcesAsset._id,
            "Indian Armed Forces Joint Operations in the 1971 India-Pakistan War",
            "Joint tri-service coordination of the Indian Army, Navy, and Air Force secured victory in 13 days"
          ),
          p("s3-en-b1", "• Indian Army: Led rapid advances in East Pakistan alongside Mukti Bahini to encircle Dhaka while defending the Western front."),
          p("s3-en-b2", "• Indian Navy: Executed **Operation Trident** (4 December 1971) and **Operation Python** against Karachi port and enforced a naval blockade of East Pakistan."),
          p("s3-en-b3", "• Indian Air Force: Established air superiority and provided vital airlift and close air support across both theatres."),
          createTable(
            "s3-en-t1",
            "Key Operations of the 1971 War",
            ["Operation", "Significance"],
            [
              ["Operation Trident", "Indian Navy missile boat strike on Karachi Harbour (4 Dec 1971)"],
              ["Operation Python", "Follow-up Indian Navy strike on Karachi port"],
              ["Operation Searchlight", "Pakistan Army crackdown in East Pakistan (25 March 1971)"],
              ["Operation Cactus Lily", "Indian Armed Forces eastern campaign (Meghna heli-bridge)"],
            ]
          ),
          p(
            "s3-en-bq",
            "**Exam Fact:** India celebrates **Indian Navy Day on 4 December** every year to commemorate **Operation Trident (4 December 1971)**.",
            "blockquote"
          ),
        ],
      },
      {
        _key: "sec-4-surrender",
        kind: "keyAspects",
        title: "4. 16 दिसंबर 1971: आत्मसमर्पण का ऐतिहासिक दस्तावेज एवं बांग्लादेश का उदय",
        titleEn: "4. 16 December 1971: Instrument of Surrender & Liberation of Bangladesh",
        body: [
          p(
            "s4-p1",
            "16 दिसंबर 1971 को ढाका में एक ऐतिहासिक समारोह आयोजित हुआ, जिसमें पाकिस्तानी सेना की पूर्वी कमान ने आत्मसमर्पण किया। इस घटना को **Instrument of Surrender (आत्मसमर्पण का दस्तावेज)** के नाम से जाना जाता है। इस दस्तावेज पर पाकिस्तान की पूर्वी कमान के प्रमुख **लेफ्टिनेंट जनरल ए.ए.के. नियाज़ी** और भारतीय एवं बांग्लादेशी सेनाओं की ओर से **लेफ्टिनेंट जनरल जगजीत सिंह अरोड़ा** ने हस्ताक्षर किए।"
          ),
          p("s4-b1", "• तारीख एवं स्थान: 16 दिसंबर 1971, ढाका (पूर्वी पाकिस्तान)।"),
          p("s4-b2", "• आत्मसमर्पण संख्या: लगभग 93,000 पाकिस्तानी सैनिकों एवं संबंधित कर्मियों ने हथियार डाले।"),
          p("s4-b3", "• बांग्लादेश को मान्यता: भारत ने **6 दिसंबर 1971** को बांग्लादेश को स्वतंत्र देश के रूप में मान्यता दी थी। बांग्लादेश में 16 दिसंबर को **विजय दिवस (Bijoy Dibosh)** के रूप में मनाया जाता है।"),
          p("s4-h3-1", "विजय दिवस का राष्ट्रीय महत्व एवं आयोजन", "h3"),
          p("s4-b4", "• राष्ट्रीय समर स्मारक, नई दिल्ली: शहीद सैनिकों को श्रद्धांजलि अर्पित की जाती है तथा तीनों सेनाओं द्वारा विशेष सैन्य समारोह आयोजित होते हैं।"),
          p("s4-b5", "• भारत-बांग्लादेश संबंध: 1971 का संघर्ष दोनों देशों के ऐतिहासिक, सांस्कृतिक और कूटनीतिक संबंधों का आधार स्तंभ है।"),
          p("s4-b6", "• अन्य सैन्य विजय दिवस: भारत 26 जुलाई को [कारगिल विजय दिवस](/current-affairs/kargil-vijay-diwas-2026) भी मनाता है।"),
        ],
        bodyEn: [
          p(
            "s4-en-p1",
            "On 16 December 1971 in Dhaka, **Lt. Gen. A.A.K. Niazi** signed the **Instrument of Surrender** before **Lt. Gen. Jagjit Singh Aurora**, Commander-in-Chief of the joint Indian and Bangladeshi forces, ending Pakistani military rule in East Pakistan."
          ),
          p("s4-en-b1", "• Recognition of Bangladesh: India formally recognized Bangladesh as an independent nation on **6 December 1971**. Bangladesh also celebrates 16 December as **Bijoy Dibosh**."),
          p("s4-en-b2", "• Commemoration: Tributes are paid at the **National War Memorial, New Delhi**, honoring martyrs and 1971 war veterans. Also explore our [Kargil Vijay Diwas 2026](/en/current-affairs/kargil-vijay-diwas-2026) article."),
        ],
      },
      {
        _key: "sec-5-exam-facts",
        kind: "prelimsPoint",
        title: "5. विजय दिवस 2026: MPPSC और अन्य प्रतियोगी परीक्षाओं के लिए महत्वपूर्ण तथ्य एवं निष्कर्ष",
        titleEn: "5. Vijay Diwas 2026: MPPSC & UPSC Exam Facts Table & Conclusion",
        body: [
          createTable(
            "s5-t1",
            "MPPSC / UPSC परीक्षा हेतु त्वरित संशोधन तालिका",
            ["प्रश्न/विषय", "उत्तर"],
            [
              ["विजय दिवस कब मनाया जाता है?", "16 दिसंबर (2026 में 55वीं वर्षगाँठ)"],
              ["विजय दिवस किस युद्ध से संबंधित है?", "1971 का भारत-पाकिस्तान युद्ध"],
              ["1971 का युद्ध कब शुरू हुआ?", "3 दिसंबर 1971 (13 दिन चला)"],
              ["पाकिस्तानी सेना ने कहाँ आत्मसमर्पण किया?", "ढाका, पूर्वी पाकिस्तान"],
              ["आत्मसमर्पण दस्तावेज पर पाकिस्तानी पक्ष से किसने हस्ताक्षर किए?", "लेफ्टिनेंट जनरल ए.ए.के. नियाज़ी"],
              ["भारतीय पक्ष से किसने हस्ताक्षर किए?", "लेफ्टिनेंट जनरल जगजीत सिंह अरोड़ा"],
              ["तत्कालीन भारतीय सेना प्रमुख", "जनरल सैम मानेकशॉ"],
              ["लगभग कितने पाकिस्तानी सैनिकों ने आत्मसमर्पण किया?", "93,000"],
              ["भारत ने बांग्लादेश को कब मान्यता दी?", "6 दिसंबर 1971"],
              ["ऑपरेशन ट्राइडेंट किस सेना से संबंधित था?", "भारतीय नौसेना (4 दिसंबर 1971)"],
            ]
          ),
          p(
            "s5-p1",
            "**निष्कर्ष:** विजय दिवस भारत के सैन्य इतिहास का एक गौरवशाली अध्याय है। 16 दिसंबर 1971 की ऐतिहासिक जीत ने न केवल युद्ध का निर्णायक परिणाम दिया, बल्कि दक्षिण एशिया के राजनीतिक मानचित्र को भी बदल दिया। **जय हिंद!** अधिक परीक्षा सामग्री के लिए हमारे [MPPSC करंट अफेयर्स हब](/mppsc-current-affairs) और [MPPSC नोट्स](/mppsc-notes) देखें।"
          ),
        ],
        bodyEn: [
          createTable(
            "s5-en-t1",
            "Quick Revision Table for MPPSC & UPSC",
            ["Question / Topic", "Answer"],
            [
              ["When is Vijay Diwas celebrated?", "16 December (55th Anniversary in 2026)"],
              ["Associated War", "1971 India-Pakistan War (3–16 Dec 1971)"],
              ["Surrender Venue", "Dhaka, East Pakistan"],
              ["Pakistani Signatory", "Lt. Gen. A.A.K. Niazi"],
              ["Indian Signatory", "Lt. Gen. Jagjit Singh Aurora"],
              ["Chief of Army Staff (1971)", "General Sam Manekshaw"],
              ["Surrendering Personnel", "Approx. 93,000"],
              ["India's Recognition of Bangladesh", "6 December 1971"],
              ["Operation Trident", "Indian Navy (4 December 1971)"],
            ]
          ),
          p(
            "s5-en-p1",
            "**Conclusion:** Vijay Diwas stands as a proud milestone in India's military history, reshaping South Asia's geopolitical map. Explore more on our [MPPSC Current Affairs Hub](/en/mppsc-current-affairs) and [MPPSC Prelims Syllabus](/en/mppsc/prelims-syllabus)."
          ),
        ],
      },
    ],
    faqs: [
      {
        question: "विजय दिवस 2026 कब मनाया जाएगा?",
        questionEn: "When is Vijay Diwas 2026 celebrated?",
        answer: "विजय दिवस 2026, बुधवार 16 दिसंबर को मनाया जा रहा है। यह 1971 के भारत-पाकिस्तान युद्ध में भारत की जीत की 55वीं वर्षगाँठ है।",
        answerEn: "Vijay Diwas 2026 is observed on Wednesday, 16 December 2026, marking the 55th anniversary of India's victory in the 1971 India-Pakistan War.",
      },
      {
        question: "भारत में विजय दिवस क्यों मनाया जाता है?",
        questionEn: "Why is Vijay Diwas celebrated in India?",
        answer: "भारत में 16 दिसंबर को 1971 के युद्ध में पाकिस्तानी सेना के आत्मसमर्पण और भारतीय सशस्त्र बलों की ऐतिहासिक जीत की याद में विजय दिवस मनाया जाता है।",
        answerEn: "Vijay Diwas is celebrated on 16 December to honor the historic victory of the Indian Armed Forces and the 1971 surrender of Pakistani forces in Dhaka.",
      },
      {
        question: "1971 के युद्ध में पाकिस्तानी सेना ने किसके सामने आत्मसमर्पण किया था?",
        questionEn: "Whom did the Pakistan Army surrender to in the 1971 war?",
        answer: "पाकिस्तान की पूर्वी कमान ने भारतीय एवं बांग्लादेशी संयुक्त सेनाओं के सामने आत्मसमर्पण किया था।",
        answerEn: "The Eastern Command of the Pakistan Army surrendered before the joint Indian and Bangladeshi forces.",
      },
      {
        question: "1971 के युद्ध में आत्मसमर्पण करने वाले पाकिस्तानी सैनिकों की संख्या कितनी थी?",
        questionEn: "How many Pakistani troops surrendered in the 1971 war?",
        answer: "इस युद्ध में लगभग 93,000 पाकिस्तानी सैनिकों एवं संबंधित कर्मियों ने आत्मसमर्पण किया था।",
        answerEn: "Approximately 93,000 Pakistani soldiers and associated personnel surrendered in Dhaka on 16 December 1971.",
      },
      {
        question: "1971 के युद्ध में भारतीय सेना के कमांडर कौन थे?",
        questionEn: "Who were the Indian military commanders in the 1971 war?",
        answer: "पूर्वी मोर्चे पर भारतीय एवं बांग्लादेशी सेनाओं की कमान लेफ्टिनेंट जनरल जगजीत सिंह अरोड़ा के पास थी। भारतीय सेना के तत्कालीन प्रमुख जनरल सैम मानेकशॉ थे।",
        answerEn: "Lt. Gen. Jagjit Singh Aurora commanded the Eastern Theatre, while General Sam Manekshaw was the Chief of the Army Staff.",
      },
      {
        question: "बांग्लादेश में विजय दिवस कब मनाया जाता है?",
        questionEn: "When is Victory Day (Bijoy Dibosh) celebrated in Bangladesh?",
        answer: "बांग्लादेश में प्रत्येक वर्ष 16 दिसंबर को विजय दिवस या बिजॉय दिवस (Bijoy Dibosh) मनाया जाता है।",
        answerEn: "Bangladesh celebrates Victory Day (Bijoy Dibosh) every year on 16 December.",
      },
      {
        question: "भारत ने बांग्लादेश को स्वतंत्र देश के रूप में कब मान्यता दी?",
        questionEn: "When did India recognize Bangladesh as an independent country?",
        answer: "भारत ने 6 दिसंबर 1971 को बांग्लादेश को स्वतंत्र देश के रूप में मान्यता दी थी।",
        answerEn: "India formally recognized Bangladesh as an independent nation on 6 December 1971.",
      },
    ],
    mcqs: [
      {
        question: "16 दिसंबर 1971 को ढाका में पाकिस्तानी सेना की पूर्वी कमान की ओर से आत्मसमर्पण दस्तावेज पर किसने हस्ताक्षर किए थे?",
        questionEn: "Who signed the Instrument of Surrender on behalf of Pakistan's Eastern Command in Dhaka on 16 December 1971?",
        options: [
          "जनरल टिक्का खान",
          "लेफ्टिनेंट जनरल ए.ए.के. नियाज़ी",
          "जनरल सैम मानेकशॉ",
          "लेफ्टिनेंट जनरल जगजीत सिंह अरोड़ा",
        ],
        optionsEn: [
          "General Tikka Khan",
          "Lt. Gen. A.A.K. Niazi",
          "General Sam Manekshaw",
          "Lt. Gen. Jagjit Singh Aurora",
        ],
        correctIndex: 1,
        explanation:
          "16 दिसंबर 1971 को ढाका में पाकिस्तानी सेना की पूर्वी कमान के प्रमुख लेफ्टिनेंट जनरल ए.ए.के. नियाज़ी ने आत्मसमर्पण दस्तावेज पर हस्ताक्षर किए थे।",
        explanationEn:
          "Lt. Gen. A.A.K. Niazi signed the Instrument of Surrender for Pakistan's Eastern Command before Lt. Gen. Jagjit Singh Aurora.",
      },
      {
        question: "वर्ष 2026 में भारत 1971 के युद्ध की विजय (विजय दिवस) की कौन-सी वर्षगाँठ मना रहा है?",
        questionEn: "Which anniversary of the 1971 war victory (Vijay Diwas) is India celebrating in 2026?",
        options: ["50वीं वर्षगाँठ", "53वीं वर्षगाँठ", "55वीं वर्षगाँठ", "60वीं वर्षगाँठ"],
        optionsEn: ["50th Anniversary", "53rd Anniversary", "55th Anniversary", "60th Anniversary"],
        correctIndex: 2,
        explanation: "1971 से 2026 तक 55 वर्ष पूरे होने पर भारत 16 दिसंबर 2026 को 55वां विजय दिवस मना रहा है।",
        explanationEn: "2026 marks 55 years since 16 December 1971 (55th Vijay Diwas).",
      },
      {
        question: "1971 के युद्ध के दौरान भारतीय नौसेना द्वारा कराची बंदरगाह पर किया गया प्रसिद्ध हमला किस ऑपरेशन के नाम से जाना जाता है?",
        questionEn: "Which Indian Navy operation struck Karachi Harbour on 4 December 1971?",
        options: ["ऑपरेशन सर्चलाइट", "ऑपरेशन ट्राइडेंट", "ऑपरेशन विजय", "ऑपरेशन मेघदूत"],
        optionsEn: ["Operation Searchlight", "Operation Trident", "Operation Vijay", "Operation Meghdoot"],
        correctIndex: 1,
        explanation: "4 दिसंबर 1971 को भारतीय नौसेना ने ऑपरेशन ट्राइडेंट चलाया था, जिसकी स्मृति में हर वर्ष 4 दिसंबर को नौसेना दिवस मनाया जाता है।",
        explanationEn: "Operation Trident was launched by the Indian Navy on 4 December 1971, commemorated annually as Indian Navy Day.",
      },
      {
        question: "भारत ने बांग्लादेश को एक स्वतंत्र राष्ट्र के रूप में आधिकारिक मान्यता किस तिथि को प्रदान की थी?",
        questionEn: "On which date did India officially recognize Bangladesh as an independent nation?",
        options: ["25 मार्च 1971", "3 दिसंबर 1971", "6 दिसंबर 1971", "16 दिसंबर 1971"],
        optionsEn: ["25 March 1971", "3 December 1971", "6 December 1971", "16 December 1971"],
        correctIndex: 2,
        explanation: "भारत ने 6 दिसंबर 1971 को बांग्लादेश को स्वतंत्र राष्ट्र के रूप में मान्यता दी थी।",
        explanationEn: "India recognized Bangladesh as an independent nation on 6 December 1971.",
      },
      {
        question: "25 मार्च 1971 को पूर्वी पाकिस्तान में बंगाली राष्ट्रवादी आंदोलन को दबाने के लिए पाकिस्तानी सेना ने कौन-सा अभियान शुरू किया था?",
        questionEn: "Which military crackdown was launched by the Pakistan Army in East Pakistan on 25 March 1971?",
        options: ["ऑपरेशन कैक्टस लिली", "ऑपरेशन पाइथन", "ऑपरेशन सर्चलाइट", "ऑपरेशन जिब्राल्टर"],
        optionsEn: ["Operation Cactus Lily", "Operation Python", "Operation Searchlight", "Operation Gibraltar"],
        correctIndex: 2,
        explanation: "25 मार्च 1971 को पाकिस्तानी सेना ने पूर्वी पाकिस्तान में ऑपरेशन सर्चलाइट शुरू किया था।",
        explanationEn: "Operation Searchlight was launched by the Pakistan Army on 25 March 1971.",
      },
      {
        question: "16 दिसंबर 1971 को ढाका में भारतीय एवं बांग्लादेशी संयुक्त सेनाओं की ओर से आत्मसमर्पण दस्तावेज पर किसने हस्ताक्षर किए?",
        questionEn: "Who signed the Instrument of Surrender on behalf of the joint Indian and Bangladeshi forces on 16 December 1971?",
        options: [
          "जनरल सैम मानेकशॉ",
          "लेफ्टिनेंट जनरल जगजीत सिंह अरोड़ा",
          "मेजर जनरल जे.एफ.आर. जैकब",
          "एयर चीफ मार्शल पी.सी. लाल",
        ],
        optionsEn: [
          "General Sam Manekshaw",
          "Lt. Gen. Jagjit Singh Aurora",
          "Maj. Gen. J.F.R. Jacob",
          "Air Chief Marshal P.C. Lal",
        ],
        correctIndex: 1,
        explanation: "भारतीय एवं बांग्लादेशी संयुक्त सेनाओं की ओर से पूर्वी कमान के प्रमुख लेफ्टिनेंट जनरल जगजीत सिंह अरोड़ा ने हस्ताक्षर किए थे।",
        explanationEn: "Lt. Gen. Jagjit Singh Aurora signed on behalf of the joint Indian and Bangladeshi forces.",
      },
      {
        question: "1971 के भारत-पाकिस्तान युद्ध के समय भारतीय सेना के प्रमुख (Chief of Army Staff) कौन थे?",
        questionEn: "Who was the Chief of the Army Staff of India during the 1971 India-Pakistan War?",
        options: ["जनरल के.एम. करियप्पा", "जनरल सैम मानेकशॉ", "जनरल के.एस. थिमैया", "जनरल विपिन रावत"],
        optionsEn: ["General K.M. Cariappa", "General Sam Manekshaw", "General K.S. Thimayya", "General Bipin Rawat"],
        correctIndex: 1,
        explanation: "1971 के युद्ध के समय भारतीय सेना के प्रमुख जनरल (बाद में फील्ड मार्शल) सैम मानेकशॉ थे।",
        explanationEn: "General (later Field Marshal) Sam Manekshaw was the Chief of the Army Staff during the 1971 war.",
      },
      {
        question: "1970 के पाकिस्तान आम चुनाव में किस राजनीतिक दल ने शेख मुजीबुर रहमान के नेतृत्व में बहुमत हासिल किया था?",
        questionEn: "Which political party won the majority under Sheikh Mujibur Rahman in the 1970 Pakistan general elections?",
        options: ["पाकिस्तान पीपुल्स पार्टी", "मुस्लिम लीग", "अवामी लीग", "मुक्ति वाहिनी"],
        optionsEn: ["Pakistan Peoples Party", "Muslim League", "Awami League", "Mukti Bahini"],
        correctIndex: 2,
        explanation: "शेख मुजीबुर रहमान के नेतृत्व वाली अवामी लीग ने 1970 के आम चुनाव में बहुमत प्राप्त किया था।",
        explanationEn: "Sheikh Mujibur Rahman's Awami League won the majority in the 1970 Pakistan general elections.",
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

  console.log("🔗 Updating reciprocal backlink on ca-kargil-vijay-diwas-2026...");
  try {
    await client
      .patch("ca-kargil-vijay-diwas-2026")
      .set({ nextArticle: { _type: "reference", _ref: "ca-vijay-diwas-2026" } })
      .commit();
    console.log("✅ Linked ca-kargil-vijay-diwas-2026 -> ca-vijay-diwas-2026");
  } catch (err) {
    console.warn("⚠️ Could not patch ca-kargil-vijay-diwas-2026:", err);
  }

  console.log("🎉 Done! Vijay Diwas 2026 published to Sanity CMS.");
}

main().catch((err) => {
  console.error("❌ Fatal error:", err);
  process.exit(1);
});
