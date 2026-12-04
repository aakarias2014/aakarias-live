"use client";

import dynamic from "next/dynamic";
import type { PopupBannerResolved } from "@/lib/sanity/popup-banner";
import { StickyCounsellingBar } from "@/components/layout/sticky-counselling-bar";

const InquiryPopup = dynamic(
  () => import("@/components/layout/inquiry-popup").then((m) => m.InquiryPopup),
  { ssr: false }
);

const ScrollInquiryModal = dynamic(
  () => import("@/components/layout/scroll-inquiry-modal").then((m) => m.ScrollInquiryModal),
  { ssr: false }
);

const WhatsAppTracker = dynamic(
  () => import("@/components/layout/whatsapp-tracker").then((m) => m.WhatsAppTracker),
  { ssr: false }
);

/**
 * Client-side lazy overlays wrapper.
 * Receives pre-fetched popupBanner data from RootLayout so Sanity is never queried in a client loop.
 */
export function ClientOverlays({ bannerData }: { bannerData: PopupBannerResolved }) {
  return (
    <>
      <WhatsAppTracker />
      <InquiryPopup />
      <ScrollInquiryModal
        posterUrl={bannerData.posterUrl}
        posterAlt={bannerData.posterAlt}
        offerBadge={bannerData.offerBadge}
        offerDateText={bannerData.offerDateText}
        endDate={bannerData.endDate}
        phoneContact={bannerData.phoneContact}
        whatsappContact={bannerData.whatsappContact}
        offerCourses={bannerData.offerCourses}
      />
      <StickyCounsellingBar />
    </>
  );
}
