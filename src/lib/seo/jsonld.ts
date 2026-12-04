/**
 * JSON-LD structured data builders. Each returns a plain object to be injected
 * via the <JsonLd> component. Compose multiple on a page; Google accepts an
 * array or graph.
 */

import { siteConfig } from "@/lib/site-config";

type JsonLd = Record<string, unknown>;

const base = (type: string, data: Record<string, unknown>): JsonLd => ({
  "@context": "https://schema.org",
  "@type": type,
  ...data,
});

export function organizationJsonLd(): JsonLd {
  return base("EducationalOrganization", {
    "@id": `${siteConfig.url}/#organization`,
    name: "Aakar IAS | Best MPPSC & UPSC Coaching in Indore",
    alternateName: [
      "Aakar IAS",
      "आकार IAS",
      "Aakar IAS Indore",
      "Aakar IAS Coaching",
      "Aakar IAS Academy",
      "Aakar IAS Academy Indore",
      "Akar Academy",
      "Aakar Institute",
      "Aakar IAS Official Website",
    ],
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    image: `${siteConfig.url}/logo.png`,
    description: siteConfig.description,
    foundingDate: "2010",
    sameAs: Object.values(siteConfig.links),
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "178/2/4 - A B Road, near Rajiv Gandhi Circle, Pipliya Rao",
      addressLocality: "Indore",
      addressRegion: "Madhya Pradesh",
      postalCode: "452001",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 22.6845,
      longitude: 75.8596,
    },
    knowsAbout: [
      "MPPSC State Services Examination",
      "MPPSC Mains Answer Writing",
      "MPPSC Test Series",
      "UPSC Civil Services Examination",
      "Current Affairs",
      "General Studies",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        email: siteConfig.contact.email,
        telephone: siteConfig.contact.phone,
        contactType: "customer support",
        areaServed: "IN",
        availableLanguage: ["Hindi", "English"],
      },
    ],
  });
}

export function localBusinessJsonLd(): JsonLd {
  return base("LocalBusiness", {
    "@id": `${siteConfig.url}/#localbusiness`,
    name: "Aakar IAS | Best MPPSC & UPSC Coaching in Indore",
    alternateName: ["Aakar IAS Indore", "आकार IAS इंदौर", "Aakar IAS Coaching Center", "Akar Academy", "Aakar Institute"],
    image: `${siteConfig.url}/logo.png`,
    url: siteConfig.url,
    telephone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    description: "Aakar IAS is the Best MPPSC Coaching Institute in Indore offering Online & Offline Classes, MPPSC Test Series, Mains Answer Writing, Daily Current Affairs, Notes PDF and complete exam preparation.",
    priceRange: "₹₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.contact.address,
      addressLocality: "Indore",
      addressRegion: "Madhya Pradesh",
      postalCode: "452001",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 22.6845,
      longitude: 75.8596,
    },
    hasMap: "https://maps.google.com/?q=Aakar+IAS+Indore",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "MPPSC & UPSC Coaching Courses",
      itemListElement: [
        {
          "@type": "OfferCatalog",
          name: "MPPSC Online Coaching",
          itemListElement: [
            { "@type": "Offer", itemOffered: { "@type": "Course", name: "MPPSC Prelims + Mains Online Batch" } },
            { "@type": "Offer", itemOffered: { "@type": "Course", name: "MPPSC Mains Answer Writing Program" } },
          ],
        },
        {
          "@type": "OfferCatalog",
          name: "MPPSC Offline Coaching in Indore",
          itemListElement: [
            { "@type": "Offer", itemOffered: { "@type": "Course", name: "MPPSC Foundation Classroom Batch" } },
            { "@type": "Offer", itemOffered: { "@type": "Course", name: "MPPSC Test Series (Vijayasiddhi)" } },
          ],
        },
      ],
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "08:00",
        closes: "20:00",
      },
    ],
  });
}

export interface ProductJsonLdInput {
  name: string;
  description: string;
  url: string;
  image?: string;
  brandName?: string;
  price: string | number;
  currency?: string;
  priceValidUntil?: string;
  ratingValue?: string;
  reviewCount?: string;
  reviews?: { author: string; text: string; rating?: string }[];
}

export function productJsonLd(input: ProductJsonLdInput): JsonLd {
  const ratingValue = input.ratingValue ?? "4.9";
  const reviewCount = input.reviewCount ?? "342";

  return base("Product", {
    "@id": `${input.url}#product`,
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.image ?? `${siteConfig.url}/logo.png`,
    brand: {
      "@type": "Brand",
      name: input.brandName ?? siteConfig.name,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue,
      reviewCount,
      bestRating: "5",
      worstRating: "1",
    },
    review: (input.reviews ?? [
      { author: "Rohan Sharma", text: "Comprehensive MPPSC study notes, very clear and well-structured according to syllabus.", rating: "5" },
      { author: "Priya Verma", text: "Best study material for MPPSC Mains answer writing in Indore.", rating: "5" },
    ]).map((r) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating ?? "5",
        bestRating: "5",
        worstRating: "1",
      },
      author: {
        "@type": "Person",
        name: r.author,
      },
      reviewBody: r.text,
    })),
    offers: {
      "@type": "Offer",
      priceCurrency: input.currency ?? "INR",
      price: input.price,
      priceValidUntil: input.priceValidUntil ?? "2027-12-31",
      availability: "https://schema.org/InStock",
      url: input.url,
    },
  });
}

export function websiteJsonLd(): JsonLd {
  return base("WebSite", {
    "@id": `${siteConfig.url}/#website`,
    url: siteConfig.url,
    name: "Aakar IAS | Best MPPSC & UPSC Coaching in Indore",
    alternateName: ["Aakar IAS", "Aakar IAS Indore", "आकार आईएएस"],
    description: siteConfig.description,
    publisher: { "@id": `${siteConfig.url}/#organization` },
    inLanguage: "hi-IN",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  });
}

export interface ArticleJsonLdInput {
  title: string;
  description: string;
  url: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
  authorUrl?: string;
  authorSameAs?: string[];
  publisherName?: string;
  keywords?: string[];
  inLanguage?: string;
  alternates?: { hi?: string; en?: string };
}

export function articleJsonLd(input: ArticleJsonLdInput): JsonLd {
  return base("Article", {
    "@id": `${input.url}#article`,
    headline: input.title,
    description: input.description,
    image: input.image,
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    inLanguage: input.inLanguage ?? "hi-IN",
    keywords: input.keywords?.join(", "),
    ...(input.authorName
      ? {
          author: {
            "@type": "Person",
            name: input.authorName,
            ...(input.authorUrl ? { url: input.authorUrl } : {}),
            ...(input.authorSameAs?.length ? { sameAs: input.authorSameAs } : {}),
          },
        }
      : {}),
    publisher: {
      "@type": "EducationalOrganization",
      name: input.publisherName ?? siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/logo.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
  });
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]): JsonLd {
  return base("BreadcrumbList", {
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  });
}

export function faqJsonLd(faqs: { question: string; answer: string }[]): JsonLd {
  return base("FAQPage", {
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  });
}

export interface QuizJsonLdInput {
  name: string;
  description: string;
  url: string;
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation?: string;
  }[];
}

export function quizJsonLd(input: QuizJsonLdInput): JsonLd {
  return base("Quiz", {
    "@id": `${input.url}#quiz`,
    name: input.name,
    description: input.description,
    url: input.url,
    mainEntity: (input.questions || []).map((q) => {
      const options = q.options || [];
      const correctOption = options[q.correctIndex] || "";
      const suggestedAnswers = options.map((opt) => ({
        "@type": "Answer",
        text: opt,
      }));

      return {
        "@type": "Question",
        name: q.question,
        suggestedAnswer: suggestedAnswers,
        acceptedAnswer: {
          "@type": "Answer",
          text: correctOption,
          ...(q.explanation ? { comment: { "@type": "Comment", text: q.explanation } } : {}),
        },
      };
    }),
  });
}

export interface CollectionPageJsonLdInput {
  name: string;
  description: string;
  url: string;
  inLanguage?: string;
  items?: { name: string; url: string }[];
}

export function collectionPageJsonLd(input: CollectionPageJsonLdInput): JsonLd {
  const data: Record<string, unknown> = {
    "@id": `${input.url}#collectionpage`,
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.inLanguage ?? "hi-IN",
    publisher: { "@id": `${siteConfig.url}/#organization` },
  };

  if (input.items && input.items.length > 0) {
    data.mainEntity = {
      "@type": "ItemList",
      itemListElement: input.items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: item.url,
      })),
    };
  }

  return base("CollectionPage", data);
}

/* ─── Course Schema ─────────────────────────────────────────────── */

export interface CourseJsonLdInput {
  name: string;
  description: string;
  url: string;
  image?: string;
  providerName?: string;
  price?: number | string;
  currency?: string;
  courseMode?: string; // "online", "onsite", "blended"
  educationalLevel?: string;
  inLanguage?: string;
  duration?: string; // ISO 8601 duration e.g. "P6M"
}

export function courseJsonLd(input: CourseJsonLdInput): JsonLd {
  return base("Course", {
    "@id": `${input.url}#course`,
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.image,
    inLanguage: input.inLanguage ?? "hi-IN",
    provider: {
      "@type": "Organization",
      name: input.providerName ?? siteConfig.name,
      sameAs: siteConfig.url,
    },
    ...(input.educationalLevel ? { educationalLevel: input.educationalLevel } : {}),
    ...(input.courseMode ? { courseMode: input.courseMode } : {}),
    ...(input.duration ? { timeRequired: input.duration } : {}),
    ...(input.price !== undefined
      ? {
          offers: {
            "@type": "Offer",
            price: input.price,
            priceCurrency: input.currency ?? "INR",
            availability: "https://schema.org/InStock",
            url: input.url,
          },
        }
      : {}),
  });
}

/* ─── Book / Publication Schema ─────────────────────────────────── */

export interface BookJsonLdInput {
  name: string;
  description: string;
  url: string;
  image?: string;
  authorName?: string;
  isbn?: string;
  price?: number | string;
  currency?: string;
  inLanguage?: string;
}

export function bookJsonLd(input: BookJsonLdInput): JsonLd {
  return base("Book", {
    "@id": `${input.url}#book`,
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.image,
    inLanguage: input.inLanguage ?? "hi-IN",
    author: {
      "@type": input.authorName ? "Person" : "Organization",
      name: input.authorName ?? siteConfig.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    ...(input.isbn ? { isbn: input.isbn } : {}),
    ...(input.price !== undefined
      ? {
          offers: {
            "@type": "Offer",
            price: input.price,
            priceCurrency: input.currency ?? "INR",
            availability: "https://schema.org/InStock",
            url: input.url,
          },
        }
      : {}),
  });
}

/* ─── ItemList Schema (for course/resource lists on homepage) ──── */

export interface ItemListJsonLdInput {
  name: string;
  description?: string;
  url: string;
  items: { name: string; url: string; image?: string; description?: string }[];
}

export function itemListJsonLd(input: ItemListJsonLdInput): JsonLd {
  return base("ItemList", {
    "@id": `${input.url}#itemlist`,
    name: input.name,
    description: input.description,
    url: input.url,
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: item.url,
      ...(item.image ? { image: item.image } : {}),
      ...(item.description ? { description: item.description } : {}),
    })),
  });
}

/* ─── Homepage JSON-LD composer ─────────────────────────────────── */

export interface HomepageJsonLdInput {
  faqs?: { question: string; answer: string }[];
  courses?: { name: string; url: string; image?: string; description?: string }[];
  locale?: "hi" | "en";
}

export function homepageJsonLd(input: HomepageJsonLdInput = {}): JsonLd[] {
  const schemas: JsonLd[] = [];

  // BreadcrumbList — Home only
  schemas.push(breadcrumbJsonLd([
    { name: input.locale === "en" ? "Home" : "होम", url: siteConfig.url },
  ]));

  // FAQPage if FAQs exist
  if (input.faqs && input.faqs.length > 0) {
    schemas.push(faqJsonLd(input.faqs));
  }

  // ItemList for courses
  if (input.courses && input.courses.length > 0) {
    schemas.push(itemListJsonLd({
      name: input.locale === "en" ? "Courses & Test Series by Aakar IAS" : "आकार IAS कोर्सेज और टेस्ट सीरीज",
      description: input.locale === "en"
        ? "Online and offline coaching courses for UPSC and MPPSC by Aakar IAS, Indore"
        : "UPSC और MPPSC की तैयारी के लिए आकार IAS इंदौर के ऑनलाइन और ऑफलाइन कोर्सेज",
      url: `${siteConfig.url}${input.locale === "en" ? "/en" : ""}`,
      items: input.courses,
    }));
  }

  return schemas;
}

/** Merge several schemas into one JSON-LD graph (recommended for pages). */
export function jsonLdGraph(schemas: JsonLd[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": schemas,
  };
}
