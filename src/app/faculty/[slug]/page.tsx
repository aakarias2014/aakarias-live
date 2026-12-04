import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getContentRepository } from "@/lib/content/content-repository";
import { buildMetadata } from "@/lib/seo/metadata";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Breadcrumb } from "@/components/content/breadcrumb";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/lib/site-config";
import { Award, ArrowLeft, BookOpen } from "lucide-react";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const repo = await getContentRepository();
  const faculty = await repo.getFacultyBySlug(slug);
  if (!faculty) return {};

  return buildMetadata({
    title: `${faculty.nameEn} (${faculty.nameHi}) — Faculty & Author | Aakar IAS`,
    description: faculty.descHi || faculty.descEn || `${faculty.nameEn} — ${faculty.titleHi} at Aakar IAS Indore.`,
    path: `/faculty/${slug}`,
    image: faculty.image,
    locale: "hi",
  });
}

export default async function FacultyProfilePage({ params }: Props) {
  const { slug } = await params;
  const repo = await getContentRepository();
  const faculty = await repo.getFacultyBySlug(slug);
  if (!faculty) notFound();

  const pageUrl = `${siteConfig.url}/faculty/${slug}`;
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: faculty.nameEn,
    alternateName: faculty.nameHi,
    jobTitle: faculty.titleEn,
    description: faculty.descEn || faculty.descHi,
    url: pageUrl,
    image: faculty.image,
    worksFor: {
      "@type": "EducationalOrganization",
      name: "Aakar IAS",
      url: siteConfig.url,
    },
    ...(faculty.sameAs?.length ? { sameAs: faculty.sameAs } : {}),
  };

  return (
    <>
      <JsonLd data={personJsonLd} />
      <Section className="pt-8 pb-4">
        <Container size="wide">
          <Breadcrumb items={[{ name: "Faculty", href: "/faculty" }, { name: faculty.nameHi }]} />
        </Container>
      </Section>
      <Section className="py-8">
        <Container size="narrow">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
              {faculty.image ? (
                <Image
                  src={faculty.image}
                  alt={faculty.nameEn}
                  width={112}
                  height={112}
                  className="h-28 w-28 rounded-2xl object-cover border border-border shrink-0"
                />
              ) : (
                <div className="h-28 w-28 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-3xl shrink-0">
                  {faculty.nameEn.charAt(0)}
                </div>
              )}
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  {faculty.nameHi} <span className="text-muted-foreground font-semibold text-xl">({faculty.nameEn})</span>
                </h1>
                <p className="text-sm font-semibold text-primary">{faculty.titleHi}</p>
                {faculty.credentials && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium bg-muted px-3 py-1 rounded-full text-foreground">
                    <Award className="h-3.5 w-3.5 text-primary" />
                    {faculty.credentials}
                  </p>
                )}
              </div>
            </div>

            {(faculty.descHi || faculty.descEn) && (
              <div className="space-y-3 text-sm sm:text-base text-muted-foreground leading-relaxed border-t border-border pt-5">
                {faculty.descHi && <p>{faculty.descHi}</p>}
                {faculty.descEn && <p>{faculty.descEn}</p>}
              </div>
            )}

            <div className="flex flex-wrap gap-3 border-t border-border pt-5">
              <Link
                href="/mppsc/syllabus"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90"
              >
                <BookOpen className="h-4 w-4" />
                MPPSC Syllabus 2026-27
              </Link>
              <Link
                href="/faculty"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
              >
                <ArrowLeft className="h-4 w-4" />
                सभी फैकल्टी देखें
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
