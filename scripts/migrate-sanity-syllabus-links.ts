import { createClient } from "@sanity/client";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  token: process.env.SANITY_API_WRITE_TOKEN!,
  apiVersion: "2024-10-01",
  useCdn: false,
});

function replaceSyllabusUrl(val: unknown): unknown {
  if (typeof val === "string") {
    return val
      .replace(/\/en\/mppsc\/syllabus-2026/g, "/en/mppsc/syllabus")
      .replace(/\/mppsc\/syllabus-2026/g, "/mppsc/syllabus");
  }
  if (Array.isArray(val)) return val.map(replaceSyllabusUrl);
  if (val && typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = replaceSyllabusUrl(v);
    }
    return out;
  }
  return val;
}

async function run() {
  const docs = await client.fetch(
    `*[pt::text(body) match "syllabus-2026" || pt::text(bodyEn) match "syllabus-2026" || (defined(sections) && string(sections) match "*syllabus-2026*") || string(nextArticle) match "*syllabus-2026*"]`,
  );
  for (const doc of docs) {
    const updated = replaceSyllabusUrl(doc) as Record<string, unknown>;
    if (JSON.stringify(updated) !== JSON.stringify(doc)) {
      await client.createOrReplace(updated as any);
      console.log("Updated Sanity doc:", doc._id);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
