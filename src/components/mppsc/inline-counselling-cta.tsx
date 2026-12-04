"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, GraduationCap, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

type InlineCounsellingCtaProps = {
  locale?: "hi" | "en";
};

export function InlineCounsellingCta({ locale = "hi" }: InlineCounsellingCtaProps) {
  const isHi = locale === "hi";
  const pathname = usePathname() ?? "/";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackedView = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || trackedView.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !trackedView.current) {
          trackedView.current = true;
          trackEvent("cta_view", {
            cta_location: "inline_counselling_cta",
            page_path: pathname,
          });
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div
      ref={containerRef}
      className="my-8 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-5 sm:p-6 shadow-soft"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
            <GraduationCap className="h-3.5 w-3.5" />
            {isHi ? "Aakar IAS Indore — फ्री मेंटरशिप" : "Aakar IAS Indore — Free Mentorship"}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-foreground">
            {isHi
              ? "MPPSC सिलेबस और 2027 स्ट्रेटजी पर फ्री काउंसलिंग पाएं"
              : "Get Free 1-on-1 Counselling on MPPSC Syllabus & 2027 Strategy"}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {isHi
              ? "इंदौर के अनुभवी फैकल्टी से बुकलिस्ट, टाइम-टेबल और Pre + Mains रोडमैप समझें।"
              : "Discuss booklist, PYQ weightage, and Prelims + Mains roadmap with Aakar IAS faculty."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href={isHi ? "/contact?source=inline_counselling_cta" : "/en/contact?source=inline_counselling_cta"}
            onClick={() =>
              trackEvent("cta_click", {
                cta_location: "inline_counselling_cta",
                action: "contact",
                page_path: pathname,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            {isHi ? "फ्री काउंसलिंग बुक करें" : "Book Free Counselling"}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="https://wa.me/919713300123?text=MPPSC%20Syllabus%20Counselling"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("cta_click", {
                cta_location: "inline_counselling_cta",
                action: "whatsapp",
                page_path: pathname,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-500/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
