"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export function isContentPagePath(pathname: string): boolean {
  const clean = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  if (clean === "/") return false;
  if (clean.startsWith("/online-courses") || clean.startsWith("/offline-courses")) return false;
  if (clean.startsWith("/studio") || clean.startsWith("/admin")) return false;
  return true;
}

/**
 * Non-intrusive sticky bottom bar shown after 50% scroll on content pages.
 * Never blurs or blocks page content.
 */
export function StickyCounsellingBar() {
  const pathname = usePathname() ?? "/";
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const trackedView = useRef(false);

  const isEn = pathname.startsWith("/en");
  const showOnPage = isContentPagePath(pathname);

  useEffect(() => {
    if (!showOnPage || dismissed) return;

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      if (window.scrollY / scrollable >= 0.5) {
        setVisible(true);
        if (!trackedView.current) {
          trackedView.current = true;
          trackEvent("cta_view", {
            cta_location: "sticky_counselling_bar",
            page_path: pathname,
          });
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [showOnPage, dismissed, pathname]);

  if (!showOnPage || !visible || dismissed) return null;

  return (
    <div
      role="region"
      aria-label={isEn ? "Counselling CTA" : "काउंसलिंग सहायता"}
      className="fixed bottom-16 lg:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-2xl rounded-2xl border border-primary/25 bg-background/95 backdrop-blur-md px-4 py-2.5 shadow-lg flex items-center justify-between gap-3"
    >
      <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
        {isEn
          ? "Need MPPSC 2027 strategy & free PDF guidance?"
          : "MPPSC 2027 तैयारी और सिलेबस मार्गदर्शन चाहिए?"}
      </p>
      <div className="flex items-center gap-2 shrink-0">
        <Link
          href={isEn ? "/en/contact?source=sticky_counselling_bar" : "/contact?source=sticky_counselling_bar"}
          onClick={() =>
            trackEvent("cta_click", {
              cta_location: "sticky_counselling_bar",
              action: "contact",
              page_path: pathname,
            })
          }
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {isEn ? "Free Counselling" : "फ्री काउंसलिंग"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close bar"
          className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
