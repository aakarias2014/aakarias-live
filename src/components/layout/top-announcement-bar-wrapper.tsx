import { getPopupBanner } from "@/lib/sanity/popup-banner";
import { TopAnnouncementBar } from "./top-announcement-bar";

/**
 * Server wrapper component that reads cached popupBanner data from Sanity CMS
 * and renders the sticky Top Announcement Bar.
 */
export async function TopAnnouncementBarWrapper() {
  const bannerData = await getPopupBanner();

  return (
    <TopAnnouncementBar
      offerBadge={bannerData.offerBadge || "🌧️ मानसून मेगा ऑफर!"}
      offerDateText={bannerData.offerDateText || "24 से 28 जुलाई तक"}
      endDate={bannerData.endDate || "2026-07-28T23:59:59.000Z"}
      step1Text={bannerData.step1Text || "🌧️ MPPSC Mains 2027 Batch — ₹21,999/- (विशेष छूट)"}
      step2Text={bannerData.step2Text || "⚡ Pre + Mains Hybrid Batch — ₹40,000/- (विशेष छूट)"}
      buttonText={bannerData.buttonText || "ऑफर देखें"}
      targetLink={bannerData.buttonLink || "/#courses"}
      phoneContact={bannerData.phoneContact}
      whatsappContact={bannerData.whatsappContact}
      isActive={bannerData.isActive}
    />
  );
}
