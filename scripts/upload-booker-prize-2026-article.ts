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

async function main() {
  console.log("🚀 Starting upload for 'Booker Prize & International Booker Prize 2026'...");

  const coverPath = path.resolve(process.cwd(), "public/images/blog/booker-prize-2026-cover.jpg");
  if (!fs.existsSync(coverPath)) {
    console.error(`❌ Missing cover image: ${coverPath}`);
    process.exit(1);
  }

  console.log("📸 Uploading cover image to Sanity...");
  const coverAsset = await client.assets.upload("image", fs.createReadStream(coverPath), {
    filename: "booker-prize-2026-cover.jpg",
    contentType: "image/jpeg",
  });
  console.log("✔ Uploaded cover image asset:", coverAsset._id);

  const docSlug = "booker-prize-2026-international-booker-prize-2026";
  const publishedAt = "2026-12-17T14:00:00Z";

  const targetDocIds = [
    { docId: "ca-booker-prize-2026", type: "currentAffairs", nextRef: "ca-ramon-magsaysay-award-2026" },
    { docId: "gk-booker-prize-2026", type: "staticGk", nextRef: "gk-72nd-national-film-awards-2024" },
  ];

  const basePayload = {
    title: sanitizeText(
      "बुकर पुरस्कार 2026 एवं अंतरराष्ट्रीय बुकर पुरस्कार 2026: विजेता M. John Harrison व Taiwan Travelogue, इतिहास और भारतीय विजेता | MPPSC & UPSC"
    ),
    titleEn: sanitizeText(
      "Booker Prize 2026 & International Booker Prize 2026: Winners M. John Harrison & Taiwan Travelogue, History & Indian Winners | MPPSC & UPSC"
    ),
    slug: { _type: "slug", current: docSlug },
    publishedAt,
    date: "2026-12-17",
    ca_date: "2026-12-17",
    readingTime: 15,
    category: { _type: "reference", _ref: "cat-misc" },
    author: { _type: "reference", _ref: "author-aakar-ias-team" },
    tags: [
      { _type: "reference", _ref: "tag-mppsc", _key: "t-mppsc" },
      { _type: "reference", _ref: "tag-art-culture", _key: "t-art" },
      { _type: "reference", _ref: "tag-international-affairs", _key: "t-intl" },
      { _type: "reference", _ref: "tag-upsc", _key: "t-upsc" },
      { _type: "reference", _ref: "tag-prelims", _key: "t-prelims" },
      { _type: "reference", _ref: "tag-mains", _key: "t-mains" },
    ],
    syllabus: [
      "MPPSC Prelims Unit 8 (अंतर्राष्ट्रीय समसामयिक घटनाएँ, प्रमुख साहित्य पुरस्कार एवं सम्मान)",
      "MPPSC Mains Paper 1 & 2 (भारतीय साहित्य, पुरस्कार एवं अंतर्राष्ट्रीय सांस्कृतिक उपलब्धियाँ)",
      "UPSC CSE Prelims & GS Paper 1 (International Literary Awards, Indian Authors & Translations)",
    ],
    mppscSyllabusUnit: "Unit 8",
    featuredImage: {
      _type: "image",
      asset: { _type: "reference", _ref: coverAsset._id },
      alt: "Booker Prize 2026 winner M John Harrison and International Booker Prize 2026 Taiwan Travelogue",
      caption:
        "बुकर पुरस्कार 2026 (एम. जॉन हैरिसन — The End of Everything) एवं अंतरराष्ट्रीय बुकर पुरस्कार 2026 (यांग शुआंग-ज़ी व लिन किंग — Taiwan Travelogue)",
    },
    excerpt: sanitizeText(
      "बुकर पुरस्कार 2026 के विजेता एम. जॉन हैरिसन (The End of Everything) और अंतरराष्ट्रीय बुकर पुरस्कार 2026 की विजेता Taiwan Travelogue (यांग शुआंग-ज़ी व अनुवादक लिन किंग) की पूरी जानकारी। इतिहास (1969), भारतीय विजेता (गीतांजलि श्री, बानू मुश्ताक), अंतर और MPPSC हेतु 8 MCQs पढ़ें।"
    ),
    excerptEn: sanitizeText(
      "Complete guide to Booker Prize 2026 winner M. John Harrison (The End of Everything) and International Booker Prize 2026 winner Taiwan Travelogue (Yang Shuang-zi & translator Lin King). Includes 1969–2026 history, Indian winners, differences, 10 FAQs & 8 MPPSC/UPSC MCQs."
    ),
    keywords: [
      "बुकर पुरस्कार 2026",
      "Booker Prize 2026",
      "International Booker Prize 2026",
      "बुकर पुरस्कार विजेता 2026",
      "M. John Harrison",
      "The End of Everything",
      "Taiwan Travelogue",
      "Yang Shuang-zi",
      "Lin King",
      "Booker Prize History 1969",
      "भारतीय बुकर पुरस्कार विजेता",
      "Geetanjali Shree Tomb of Sand",
      "Banu Mushtaq Heart Lamp 2025",
      "MPPSC Current Affairs 2026",
      "Awards and Honours 2026 MPPSC",
    ],
    sources: [
      {
        label: "The Booker Prize 2026 – Official Winner Announcement",
        url: "https://thebookerprizes.com/media-centre/press-releases/the-end-of-everything-by-m-john-harrison-wins-the-booker-prize-2026",
      },
      {
        label: "The Booker Prize 2026 – Official Prize Year Page",
        url: "https://thebookerprizes.com/the-booker-library/prize-years/2026",
      },
      {
        label: "International Booker Prize 2026 – Official Winner Announcement",
        url: "https://thebookerprizes.com/media-centre/press-releases/taiwan-travelogue-by-yang-shuang-zi-translated-by-lin-king-wins-the",
      },
      {
        label: "International Booker Prize 2026 – Official Prize Year Page",
        url: "https://thebookerprizes.com/the-booker-library/prize-years/international/2026",
      },
    ],
    sections: [
      {
        _key: "sec-1-booker-2026",
        kind: "whyInNews",
        title: "1. बुकर पुरस्कार 2026 (Booker Prize 2026): विजेता एम. जॉन हैरिसन एवं मुख्य तथ्य",
        titleEn: "1. Booker Prize 2026: Winner M. John Harrison & Key Facts",
        body: [
          p(
            "s1-p1",
            "**बुकर पुरस्कार 2026** और **अंतरराष्ट्रीय बुकर पुरस्कार 2026** साहित्य जगत के दो प्रतिष्ठित पुरस्कार हैं। वर्ष 2026 में मुख्य बुकर पुरस्कार ब्रिटिश लेखक **एम. जॉन हैरिसन (M. John Harrison)** को उनके उपन्यास **The End of Everything** के लिए मिला। वहीं, अंतरराष्ट्रीय बुकर पुरस्कार 2026 ताइवानी लेखिका **यांग शुआंग-ज़ी (Yáng Shuāng-zǐ)** की पुस्तक **Taiwan Travelogue** को मिला, जिसका अंग्रेजी अनुवाद **लिन किंग (Lin King)** ने किया है।"
          ),
          p(
            "s1-p2",
            "प्रतियोगी परीक्षाओं ([MPPSC Prelims Unit 8](/mppsc/prelims-syllabus) और [पुरस्कार एवं सम्मान हब](/awards-and-honors)) में इनके विजेता, पुस्तकें, लेखक, अनुवादक, पुरस्कार राशि और इतिहास से सीधे प्रश्न पूछे जाते हैं। अन्य प्रमुख सम्मानों के लिए [रमन मैग्सेसे पुरस्कार 2026](/current-affairs/ramon-magsaysay-award-2026-winners-list) तथा [72वें राष्ट्रीय फिल्म पुरस्कार 2026](/current-affairs/72nd-national-film-awards-2024-winners-list-mppsc-upsc) भी अवश्य पढ़ें।"
          ),
          createTable(
            "s1-t1",
            "बुकर पुरस्कार 2026: महत्वपूर्ण तथ्य",
            ["विवरण", "जानकारी"],
            [
              ["पुरस्कार", "बुकर पुरस्कार 2026 (Booker Prize 2026)"],
              ["विजेता", "एम. जॉन हैरिसन (M. John Harrison)"],
              ["देश", "ब्रिटेन"],
              ["विजेता पुस्तक", "The End of Everything"],
              ["प्रकाशक", "Serpent's Tail"],
              ["घोषणा की तारीख", "2 नवंबर 2026"],
              ["समारोह स्थल", "Old Billingsgate, लंदन"],
              ["पुरस्कार राशि", "£50,000 और ट्रॉफी"],
              ["निर्णायक मंडल की अध्यक्ष", "मैरी बेयर्ड (Mary Beard)"],
            ]
          ),
          p("s1-h3-1", "एम. जॉन हैरिसन कौन हैं एवं The End of Everything की विषयवस्तु", "h3"),
          p("s1-b1", "• सबसे उम्रदराज विजेता: 81 वर्ष की आयु में वे बुकर पुरस्कार के इतिहास के सबसे अधिक उम्र के विजेता बने।"),
          p("s1-b2", "• पहला नामांकन व 13वाँ उपन्यास: 'The End of Everything' उनका 13वाँ उपन्यास और पुरस्कार के लिए पहला नामांकन था। स्वतंत्र प्रकाशक Serpent's Tail को भी पहली सफलता मिली।"),
          p("s1-b3", "• विषयवस्तु: यह निकट भविष्य की पृष्ठभूमि पर आधारित एक व्यंग्यात्मक और डायस्टोपियन उपन्यास है, जो फिलिप टेनेन्ट और उनकी बुजुर्ग चाची मार्नी के जीवन के माध्यम से सामाजिक बदलावों की पड़ताल करता है।"),
        ],
        bodyEn: [
          p(
            "s1-en-p1",
            "The **2026 Booker Prize** was awarded on **2 November 2026** at Old Billingsgate, London to British author **M. John Harrison** for his 13th novel, **The End of Everything** (published by Serpent's Tail). At age 81, Harrison became the oldest winner in Booker Prize history. The judging panel was chaired by Mary Beard, and the prize carries **£50,000** plus a trophy."
          ),
          p(
            "s1-en-p2",
            "For [MPPSC Prelims Unit 8](/en/mppsc/prelims-syllabus) and [Awards & Honours](/en/awards-and-honors), explore our guides on the [Ramon Magsaysay Award 2026](/en/current-affairs/ramon-magsaysay-award-2026-winners-list) and [72nd National Film Awards](/en/current-affairs/72nd-national-film-awards-2024-winners-list-mppsc-upsc)."
          ),
          createTable(
            "s1-en-t1",
            "Booker Prize 2026: Key Facts",
            ["Particulars", "Details"],
            [
              ["Award", "Booker Prize 2026"],
              ["Winner", "M. John Harrison (United Kingdom)"],
              ["Winning Novel", "The End of Everything"],
              ["Publisher", "Serpent's Tail"],
              ["Announcement Date", "2 November 2026"],
              ["Venue", "Old Billingsgate, London"],
              ["Prize Money", "£50,000 and Trophy"],
              ["Chair of Judges", "Mary Beard"],
            ]
          ),
        ],
      },
      {
        _key: "sec-2-intl-booker-2026",
        kind: "keyHighlights",
        title: "2. अंतरराष्ट्रीय बुकर पुरस्कार 2026 (International Booker Prize 2026) एवं दोनों पुरस्कारों में अंतर",
        titleEn: "2. International Booker Prize 2026 & Comparison with Booker Prize",
        body: [
          p(
            "s2-p1",
            "अंतरराष्ट्रीय बुकर पुरस्कार 2026 ताइवानी लेखिका **यांग शुआंग-ज़ी (Yáng Shuāng-zǐ)** की पुस्तक **Taiwan Travelogue** को प्रदान किया गया। इसका अंग्रेजी अनुवाद **लिन किंग (Lin King)** ने किया। विजेता की घोषणा **19 मई 2026** को लंदन के Tate Modern में हुई।"
          ),
          createTable(
            "s2-t1",
            "अंतरराष्ट्रीय बुकर पुरस्कार 2026: महत्वपूर्ण तथ्य",
            ["विवरण", "जानकारी"],
            [
              ["पुरस्कार", "International Booker Prize 2026"],
              ["विजेता पुस्तक", "Taiwan Travelogue"],
              ["लेखिका", "यांग शुआंग-ज़ी (Yáng Shuāng-zǐ)"],
              ["अनुवादक", "लिन किंग (Lin King)"],
              ["लेखिका का देश व मूल भाषा", "ताइवान (मंदारिन चीनी)"],
              ["घोषणा की तारीख व स्थल", "19 मई 2026 — Tate Modern, लंदन"],
              ["कुल पुरस्कार राशि व विभाजन", "£50,000 (लेखिका व अनुवादक को £25,000-£25,000)"],
            ]
          ),
          p("s2-h3-1", "Taiwan Travelogue की विषयवस्तु एवं विशेष उपलब्धियाँ", "h3"),
          p("s2-b1", "• पृष्ठभूमि: 1930 के दशक में जापानी शासन के अधीन ताइवान की पृष्ठभूमि में दो महिलाओं की यात्रा के माध्यम से इतिहास, उपनिवेशवाद और सांस्कृतिक पहचान का चित्रण।"),
          p("s2-b2", "• ऐतिहासिक उपलब्धि: 'Taiwan Travelogue' अंतरराष्ट्रीय बुकर जीतने वाली मंदारिन चीनी से अनूदित पहली पुस्तक बनी और यांग शुआंग-ज़ी पहली ताइवानी विजेता लेखिका बनीं।"),
          p("s2-h3-2", "बुकर पुरस्कार और अंतरराष्ट्रीय बुकर पुरस्कार में अंतर", "h3"),
          createTable(
            "s2-t2",
            "बुकर पुरस्कार बनाम अंतरराष्ट्रीय बुकर पुरस्कार",
            ["आधार", "बुकर पुरस्कार (Booker Prize)", "अंतरराष्ट्रीय बुकर पुरस्कार (International Booker Prize)"],
            [
              ["उद्देश्य", "अंग्रेजी में लिखे गए उत्कृष्ट उपन्यास को सम्मानित करना", "अंग्रेजी में अनूदित उत्कृष्ट कथा साहित्य को सम्मानित करना"],
              ["पुस्तक की भाषा", "मूल रूप से अंग्रेजी", "मूल रूप से कोई अन्य भाषा, अंग्रेजी अनुवाद के साथ"],
              ["पात्रता", "किसी भी देश के लेखक; पुस्तक यूके/आयरलैंड में प्रकाशित हो", "किसी भी भाषा के लेखक और अंग्रेजी अनुवादक"],
              ["पुरस्कार राशि वितरण", "£50,000 विजेता लेखक को", "£50,000 लेखक और अनुवादक के बीच बराबर (£25k-£25k)"],
              ["2026 के विजेता", "M. John Harrison (The End of Everything)", "Yáng Shuāng-zǐ और Lin King (Taiwan Travelogue)"],
            ]
          ),
        ],
        bodyEn: [
          p(
            "s2-en-p1",
            "The **2026 International Booker Prize** was awarded on **19 May 2026** at Tate Modern, London to **Taiwan Travelogue** by Taiwanese author **Yáng Shuāng-zǐ**, translated from Mandarin Chinese by **Lin King**. It is the first Mandarin Chinese work and first Taiwanese author to win the prize. The **£50,000** prize is split equally (£25,000 each)."
          ),
          createTable(
            "s2-en-t1",
            "Booker Prize vs International Booker Prize (2026)",
            ["Basis", "Booker Prize", "International Booker Prize"],
            [
              ["Focus", "Original fiction written in English", "Fiction translated into English from any language"],
              ["Prize Split", "£50,000 to the author", "£50,000 split equally between author & translator"],
              ["2026 Winner", "M. John Harrison (The End of Everything)", "Yáng Shuāng-zǐ & Lin King (Taiwan Travelogue)"],
            ]
          ),
        ],
      },
      {
        _key: "sec-3-history-indians",
        kind: "background",
        title: "3. दोनों पुरस्कारों का इतिहास (1969, 2005, 2016) एवं भारतीय विजेता",
        titleEn: "3. History (1969, 2005, 2016) & Indian / Indian-Language Winners",
        body: [
          p("s3-h3-1", "बुकर पुरस्कार का इतिहास (1969 से वर्तमान)", "h3"),
          p("s3-b1", "• स्थापना (1969): Booker-McConnell कंपनी द्वारा; पहले विजेता पी. एच. न्यूबी (P. H. Newby) — पुस्तक 'Something to Answer For'।"),
          p("s3-b2", "• नाम व पात्रता बदलाव: 2002 में 'Man Booker Prize' बना; 2014 में सभी देशों के अंग्रेजी लेखकों के लिए खुला; 2019 में पुनः 'Booker Prize' नाम हुआ।"),
          p("s3-h3-2", "अंतरराष्ट्रीय बुकर पुरस्कार का इतिहास (2005 और 2016)", "h3"),
          p("s3-b3", "• 2005 में शुरुआत: द्विवार्षिक आजीवन योगदान पुरस्कार के रूप में शुरू।"),
          p("s3-b4", "• 2016 में नया स्वरूप: प्रतिवर्ष अनूदित एक पुस्तक को सम्मान; नए स्वरूप का पहला पुरस्कार हान कांग (Han Kang) की पुस्तक 'The Vegetarian' (अनुवादक: डेबोरा स्मिथ) को मिला।"),
          p("s3-h3-3", "बुकर पुरस्कार जीतने वाले भारतीय एवं भारतीय मूल के लेखक", "h3"),
          createTable(
            "s3-t1",
            "भारतीय एवं भारतीय मूल के बुकर पुरस्कार विजेता",
            ["वर्ष", "लेखक", "विजेता पुस्तक", "महत्वपूर्ण तथ्य"],
            [
              ["1971", "वी. एस. नायपॉल (V. S. Naipaul)", "In a Free State", "भारतीय मूल के लेखक"],
              ["1981", "सलमान रुश्दी (Salman Rushdie)", "Midnight's Children", "1993 में Booker of Bookers व 2008 में Best of the Booker"],
              ["1997", "अरुंधति रॉय (Arundhati Roy)", "The God of Small Things", "बुकर पुरस्कार जीतने वाली पहली भारतीय महिला"],
              ["2006", "किरण देसाई (Kiran Desai)", "The Inheritance of Loss", "भारतीय मूल की लेखिका"],
              ["2008", "अरविंद अडिगा (Aravind Adiga)", "The White Tiger", "अपने पहले उपन्यास के लिए पुरस्कार प्राप्त किया"],
            ]
          ),
          p("s3-h3-4", "अंतरराष्ट्रीय बुकर पुरस्कार जीतने वाली भारतीय भाषाओं की कृतियाँ", "h3"),
          p("s3-b5", "• गीतांजलि श्री (2022): हिंदी उपन्यास 'रेत समाधि' (अंग्रेजी शीर्षक: Tomb of Sand, अनुवादक: डेजी रॉकवेल) — अंतरराष्ट्रीय बुकर जीतने वाली पहली हिंदी पुस्तक।"),
          p("s3-b6", "• बानू मुश्ताक (2025): कन्नड़ कहानी संग्रह 'Heart Lamp' (अनुवादक: दीपा भास्ती) — अंतरराष्ट्रीय बुकर जीतने वाला पहला कन्नड़ कहानी संग्रह।"),
        ],
        bodyEn: [
          p("s3-en-b1", "• Booker Prize History: Founded in 1969 (first winner P. H. Newby for 'Something to Answer For'); renamed Man Booker in 2002; opened globally in 2014; reverted to Booker Prize in 2019."),
          p("s3-en-b2", "• International Booker History: Started in 2005 as a biennial lifetime award; redesigned in 2016 as an annual translated-book award (first 2016 winner: Han Kang's 'The Vegetarian', trans. Deborah Smith)."),
          createTable(
            "s3-en-t1",
            "Indian & Indian-Origin Booker Winners + Indian Language International Booker Winners",
            ["Year", "Author / Translator", "Work", "Key Fact"],
            [
              ["1971", "V. S. Naipaul", "In a Free State", "Indian-origin author"],
              ["1981", "Salman Rushdie", "Midnight's Children", "Booker of Bookers (1993) & Best of the Booker (2008)"],
              ["1997", "Arundhati Roy", "The God of Small Things", "First Indian woman to win the Booker Prize"],
              ["2006", "Kiran Desai", "The Inheritance of Loss", "Indian-origin novelist"],
              ["2008", "Aravind Adiga", "The White Tiger", "Won for debut novel"],
              ["2022 (Intl)", "Geetanjali Shree / Daisy Rockwell", "Tomb of Sand (Ret Samadhi)", "First Hindi book to win International Booker"],
              ["2025 (Intl)", "Banu Mushtaq / Deepa Bhasthi", "Heart Lamp", "First Kannada collection to win International Booker"],
            ]
          ),
        ],
      },
      {
        _key: "sec-4-vocab-revision",
        kind: "prelimsPoint",
        title: "4. परीक्षा उपयोगी शब्दावली, त्वरित संशोधन (Quick Revision) एवं निष्कर्ष",
        titleEn: "4. Key Literary Terms, Quick Revision & Conclusion",
        body: [
          createTable(
            "s4-t1",
            "परीक्षा के लिए महत्वपूर्ण साहित्यिक शब्दावली",
            ["शब्द", "अर्थ"],
            [
              ["Fiction", "कल्पना पर आधारित साहित्यिक रचना"],
              ["Dystopian Fiction", "ऐसे काल्पनिक समाज का चित्रण जहाँ परिस्थितियाँ दमनकारी या अव्यवस्थित हों"],
              ["Translation / Translator", "अनुवाद / अनुवादक"],
              ["Shortlist / Longlist", "अंतिम चयन सूची / विस्तृत चयन सूची"],
              ["Postcolonial Literature", "उपनिवेशवाद के प्रभावों और उसके बाद के समाज-संस्कृति पर आधारित साहित्य"],
            ]
          ),
          p("s4-b1", "• 1969: बुकर पुरस्कार की शुरुआत (पहले विजेता पी. एच. न्यूबी — Something to Answer For)।"),
          p("s4-b2", "• 2005 / 2016: अंतरराष्ट्रीय बुकर शुरुआत (2005) और वर्तमान स्वरूप (2016 — The Vegetarian)।"),
          p("s4-b3", "• 2026 मुख्य बुकर: एम. जॉन हैरिसन (The End of Everything), £50,000।"),
          p("s4-b4", "• 2026 अंतरराष्ट्रीय बुकर: यांग शुआंग-ज़ी व अनुवादक लिन किंग (Taiwan Travelogue)।"),
          p("s4-b5", "• भारतीय भाषा कृतियाँ: गीतांजलि श्री ('रेत समाधि'/Tomb of Sand, 2022) व बानू मुश्ताक (Heart Lamp, 2025)।"),
          p(
            "s4-p1",
            "**निष्कर्ष:** वर्ष 2026 में *The End of Everything* और *Taiwan Travelogue* की जीत साहित्य में विविधता और अनुवाद के महत्व को दर्शाती है। MPPSC व UPSC की तैयारी के लिए हमारे [MPPSC करंट अफेयर्स हब](/mppsc-current-affairs) और [MPPSC नोट्स](/mppsc-notes) देखें।"
          ),
        ],
        bodyEn: [
          p("s4-en-b1", "• 1969: Booker Prize founded (first winner P. H. Newby — Something to Answer For)."),
          p("s4-en-b2", "• 2005 / 2016: International Booker founded (2005); annual translated book format (2016 — The Vegetarian)."),
          p("s4-en-b3", "• 2026 Booker: M. John Harrison (The End of Everything), £50,000."),
          p("s4-en-b4", "• 2026 International Booker: Yáng Shuāng-zǐ & Lin King (Taiwan Travelogue), £25,000 each."),
          p(
            "s4-en-p1",
            "**Conclusion:** Explore more literary & international awards on our [MPPSC Current Affairs Hub](/en/mppsc-current-affairs) and [Awards & Honours](/en/awards-and-honors)."
          ),
        ],
      },
    ],
    faqs: [
      {
        question: "बुकर पुरस्कार 2026 किसने जीता?",
        questionEn: "Who won the Booker Prize 2026?",
        answer: "बुकर पुरस्कार 2026 ब्रिटिश लेखक एम. जॉन हैरिसन ने अपने उपन्यास 'The End of Everything' के लिए जीता।",
        answerEn: "British author M. John Harrison won the 2026 Booker Prize for his novel 'The End of Everything'.",
      },
      {
        question: "बुकर पुरस्कार 2026 की पुरस्कार राशि कितनी है?",
        questionEn: "What is the prize money for the Booker Prize 2026?",
        answer: "बुकर पुरस्कार के विजेता को £50,000 और एक ट्रॉफी प्रदान की जाती है।",
        answerEn: "The Booker Prize winner receives £50,000 and a trophy.",
      },
      {
        question: "अंतरराष्ट्रीय बुकर पुरस्कार 2026 किसने जीता?",
        questionEn: "Who won the International Booker Prize 2026?",
        answer: "अंतरराष्ट्रीय बुकर पुरस्कार 2026 यांग शुआंग-ज़ी की पुस्तक 'Taiwan Travelogue' को मिला। इसका अंग्रेजी अनुवाद लिन किंग ने किया है।",
        answerEn: "Taiwanese author Yáng Shuāng-zǐ and translator Lin King won the 2026 International Booker Prize for 'Taiwan Travelogue'.",
      },
      {
        question: "बुकर पुरस्कार और अंतरराष्ट्रीय बुकर पुरस्कार में क्या अंतर है?",
        questionEn: "What is the difference between the Booker Prize and International Booker Prize?",
        answer: "बुकर पुरस्कार मूल रूप से अंग्रेजी में लिखे गए उपन्यास को दिया जाता है, जबकि अंतरराष्ट्रीय बुकर पुरस्कार किसी अन्य भाषा में लिखी गई और अंग्रेजी में अनूदित पुस्तक को दिया जाता है।",
        answerEn: "The Booker Prize honors original English-language fiction, while the International Booker Prize honors fiction translated into English.",
      },
      {
        question: "बुकर पुरस्कार की स्थापना कब हुई?",
        questionEn: "When was the Booker Prize established?",
        answer: "बुकर पुरस्कार की शुरुआत वर्ष 1969 में हुई थी। इसके पहले विजेता पी. एच. न्यूबी थे।",
        answerEn: "The Booker Prize was established in 1969, with P. H. Newby as its first winner.",
      },
      {
        question: "अंतरराष्ट्रीय बुकर पुरस्कार की शुरुआत कब हुई?",
        questionEn: "When was the International Booker Prize started?",
        answer: "इस पुरस्कार की शुरुआत 2005 में हुई थी और इसका वर्तमान वार्षिक पुस्तक-केंद्रित स्वरूप 2016 में शुरू हुआ।",
        answerEn: "It was launched in 2005 and redesigned into its current annual translated-book format in 2016.",
      },
      {
        question: "अंतरराष्ट्रीय बुकर पुरस्कार जीतने वाली पहली हिंदी पुस्तक कौन-सी है?",
        questionEn: "Which is the first Hindi book to win the International Booker Prize?",
        answer: "गीतांजलि श्री की 'रेत समाधि' (अंग्रेजी अनुवाद: Tomb of Sand, अनुवादक: डेजी रॉकवेल) वर्ष 2022 में अंतरराष्ट्रीय बुकर जीतने वाली पहली हिंदी पुस्तक बनी।",
        answerEn: "Geetanjali Shree's 'Ret Samadhi' (translated as 'Tomb of Sand' by Daisy Rockwell) won in 2022 as the first Hindi work.",
      },
      {
        question: "Heart Lamp पुस्तक की लेखिका और अनुवादक कौन हैं?",
        questionEn: "Who are the author and translator of 'Heart Lamp'?",
        answer: "Heart Lamp की लेखिका बानू मुश्ताक हैं और इसका अंग्रेजी अनुवाद दीपा भास्ती ने किया है। इस पुस्तक को 2025 में अंतरराष्ट्रीय बुकर पुरस्कार मिला।",
        answerEn: "Banu Mushtaq authored 'Heart Lamp' in Kannada and Deepa Bhasthi translated it into English, winning the 2025 International Booker Prize.",
      },
      {
        question: "अंतरराष्ट्रीय बुकर पुरस्कार की राशि किसे मिलती है?",
        questionEn: "How is the International Booker Prize money distributed?",
        answer: "वर्तमान स्वरूप में £50,000 की पुरस्कार राशि लेखक और अनुवादक के बीच बराबर (£25,000-£25,000) बाँटी जाती है।",
        answerEn: "The £50,000 prize is divided equally (£25,000 each) between the author and the translator.",
      },
      {
        question: "बुकर पुरस्कार 2026 के निर्णायक मंडल की अध्यक्ष कौन थीं?",
        questionEn: "Who chaired the 2026 Booker Prize judging panel?",
        answer: "मुख्य बुकर पुरस्कार 2026 के निर्णायक मंडल की अध्यक्ष मैरी बेयर्ड (Mary Beard) थीं।",
        answerEn: "Classicist and historian Mary Beard chaired the 2026 Booker Prize judging panel.",
      },
    ],
    mcqs: [
      {
        question: "बुकर पुरस्कार 2026 किस लेखक को प्रदान किया गया?",
        questionEn: "Which author won the Booker Prize 2026?",
        options: ["सलमान रुश्दी", "एम. जॉन हैरिसन", "अरविंद अडिगा", "डगलस स्टुअर्ट"],
        optionsEn: ["Salman Rushdie", "M. John Harrison", "Aravind Adiga", "Douglas Stuart"],
        correctIndex: 1,
        explanation: "ब्रिटिश लेखक एम. जॉन हैरिसन ने 81 वर्ष की आयु में 'The End of Everything' के लिए बुकर पुरस्कार 2026 जीता।",
        explanationEn: "British author M. John Harrison won the 2026 Booker Prize at age 81 for 'The End of Everything'.",
      },
      {
        question: "बुकर पुरस्कार 2026 की विजेता पुस्तक कौन-सी है?",
        questionEn: "Which book won the Booker Prize 2026?",
        options: ["Taiwan Travelogue", "Heart Lamp", "The End of Everything", "The White Tiger"],
        optionsEn: ["Taiwan Travelogue", "Heart Lamp", "The End of Everything", "The White Tiger"],
        correctIndex: 2,
        explanation: "'The End of Everything' एम. जॉन हैरिसन का 13वाँ उपन्यास है जिसने बुकर पुरस्कार 2026 जीता।",
        explanationEn: "'The End of Everything' is M. John Harrison's 13th novel and the 2026 Booker Prize winner.",
      },
      {
        question: "अंतरराष्ट्रीय बुकर पुरस्कार 2026 किस पुस्तक को मिला?",
        questionEn: "Which book won the International Booker Prize 2026?",
        options: ["Tomb of Sand", "Taiwan Travelogue", "Heart Lamp", "The Vegetarian"],
        optionsEn: ["Tomb of Sand", "Taiwan Travelogue", "Heart Lamp", "The Vegetarian"],
        correctIndex: 1,
        explanation: "'Taiwan Travelogue' अंतरराष्ट्रीय बुकर पुरस्कार 2026 जीतने वाली मंदारिन चीनी से अनूदित पहली पुस्तक बनी।",
        explanationEn: "'Taiwan Travelogue' became the first work translated from Mandarin Chinese to win the International Booker Prize.",
      },
      {
        question: "Taiwan Travelogue की लेखिका कौन हैं?",
        questionEn: "Who is the author of 'Taiwan Travelogue'?",
        options: ["गीतांजलि श्री", "बानू मुश्ताक", "यांग शुआंग-ज़ी", "अरुंधति रॉय"],
        optionsEn: ["Geetanjali Shree", "Banu Mushtaq", "Yáng Shuāng-zǐ", "Arundhati Roy"],
        correctIndex: 2,
        explanation: "ताइवानी लेखिका यांग शुआंग-ज़ी अंतरराष्ट्रीय बुकर पुरस्कार जीतने वाली पहली ताइवानी लेखिका बनीं।",
        explanationEn: "Yáng Shuāng-zǐ became the first Taiwanese author to win the International Booker Prize.",
      },
      {
        question: "Taiwan Travelogue का अंग्रेजी अनुवाद किसने किया?",
        questionEn: "Who translated 'Taiwan Travelogue' into English?",
        options: ["डेजी रॉकवेल", "लिन किंग", "दीपा भास्ती", "डेबोरा स्मिथ"],
        optionsEn: ["Daisy Rockwell", "Lin King", "Deepa Bhasthi", "Deborah Smith"],
        correctIndex: 1,
        explanation: "लिन किंग ने Taiwan Travelogue का मंदारिन चीनी से अंग्रेजी में अनुवाद किया।",
        explanationEn: "Lin King translated 'Taiwan Travelogue' from Mandarin Chinese into English.",
      },
      {
        question: "अंतरराष्ट्रीय बुकर पुरस्कार 2022 जीतने वाली पहली हिंदी पुस्तक 'रेत समाधि' (Tomb of Sand) का अंग्रेजी अनुवाद किसने किया?",
        questionEn: "Who translated the 2022 International Booker winner 'Tomb of Sand' (Ret Samadhi) into English?",
        options: ["लिन किंग", "दीपा भास्ती", "डेजी रॉकवेल", "डेबोरा स्मिथ"],
        optionsEn: ["Lin King", "Deepa Bhasthi", "Daisy Rockwell", "Deborah Smith"],
        correctIndex: 2,
        explanation: "गीतांजलि श्री के हिंदी उपन्यास 'रेत समाधि' का अंग्रेजी अनुवाद डेजी रॉकवेल ने 'Tomb of Sand' नाम से किया।",
        explanationEn: "Daisy Rockwell translated Geetanjali Shree's Hindi novel 'Ret Samadhi' into 'Tomb of Sand'.",
      },
      {
        question: "बुकर पुरस्कार की स्थापना किस वर्ष हुई थी और इसके पहले विजेता कौन थे?",
        questionEn: "In which year was the Booker Prize founded, and who was its first winner?",
        options: [
          "1955 — वी. एस. नायपॉल",
          "1969 — पी. एच. न्यूबी",
          "1975 — सलमान रुश्दी",
          "2005 — हान कांग",
        ],
        optionsEn: [
          "1955 — V. S. Naipaul",
          "1969 — P. H. Newby",
          "1975 — Salman Rushdie",
          "2005 — Han Kang",
        ],
        correctIndex: 1,
        explanation: "बुकर पुरस्कार की स्थापना 1969 में हुई थी और इसके पहले विजेता पी. एच. न्यूबी (Something to Answer For) थे।",
        explanationEn: "The Booker Prize was founded in 1969, and P. H. Newby won the inaugural prize for 'Something to Answer For'.",
      },
      {
        question: "2025 में अंतरराष्ट्रीय बुकर पुरस्कार जीतने वाला पहला कन्नड़ कहानी संग्रह 'Heart Lamp' किसके द्वारा लिखा और अनूदित किया गया?",
        questionEn: "Who wrote and translated 'Heart Lamp', the first Kannada collection to win the 2025 International Booker Prize?",
        options: [
          "गीतांजलि श्री और डेजी रॉकवेल",
          "बानू मुश्ताक और दीपा भास्ती",
          "अरुंधति रॉय और किरण देसाई",
          "यांग शुआंग-ज़ी और लिन किंग",
        ],
        optionsEn: [
          "Geetanjali Shree and Daisy Rockwell",
          "Banu Mushtaq and Deepa Bhasthi",
          "Arundhati Roy and Kiran Desai",
          "Yáng Shuāng-zǐ and Lin King",
        ],
        correctIndex: 1,
        explanation: "कन्नड़ लेखिका बानू मुश्ताक की पुस्तक 'Heart Lamp' (अनुवादक: दीपा भास्ती) ने 2025 में अंतरराष्ट्रीय बुकर पुरस्कार जीता।",
        explanationEn: "Banu Mushtaq's Kannada collection 'Heart Lamp', translated by Deepa Bhasthi, won the 2025 International Booker Prize.",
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

  console.log("🔗 Updating reciprocal backlink on ca-ramon-magsaysay-award-2026...");
  try {
    await client
      .patch("ca-ramon-magsaysay-award-2026")
      .set({ nextArticle: { _type: "reference", _ref: "ca-booker-prize-2026" } })
      .commit();
    console.log("✅ Linked ca-ramon-magsaysay-award-2026 -> ca-booker-prize-2026");
  } catch (err) {
    console.warn("⚠️ Could not patch ca-ramon-magsaysay-award-2026:", err);
  }

  console.log("🎉 Done! Booker Prize 2026 published to Sanity CMS.");
}

main().catch((err) => {
  console.error("❌ Fatal error:", err);
  process.exit(1);
});
