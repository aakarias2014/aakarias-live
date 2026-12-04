import { cache } from "react";
import { sanityFetch } from "@/lib/sanity/fetch";
import { imageUrl } from "@/lib/sanity/image";

export type OfferCourseItem = {
  courseName: string;
  originalPrice?: string;
  offerPrice?: string;
  badgeText?: string;
};

export type PopupBannerResolved = {
  title?: string;
  offerBadge?: string;
  offerDateText?: string;
  endDate?: string;
  step1Text?: string;
  step2Text?: string;
  buttonText?: string;
  buttonLink?: string;
  phoneContact: string;
  whatsappContact: string;
  posterUrl: string;
  posterAlt: string;
  offerCourses?: OfferCourseItem[];
  isActive: boolean;
};

type RawPopupBanner = {
  title?: string;
  offerBadge?: string;
  offerDateText?: string;
  endDate?: string;
  step1Text?: string;
  step2Text?: string;
  buttonText?: string;
  buttonLink?: string;
  phoneContact?: string;
  whatsappContact?: string;
  image?: unknown;
  altText?: string | null;
  offerCourses?: OfferCourseItem[];
  isActive?: boolean;
} | null;

/**
 * Fetches the active popupBanner from Sanity once per server request (React cache + ISR).
 * Prevents client-side re-render loops.
 */
export const getPopupBanner = cache(async (): Promise<PopupBannerResolved> => {
  let bannerData: RawPopupBanner = null;

  try {
    bannerData = await sanityFetch<RawPopupBanner>({
      query: `*[_type == "popupBanner" && isActive == true] | order(_updatedAt desc)[0]{
        title,
        offerBadge,
        offerDateText,
        endDate,
        step1Text,
        step2Text,
        buttonText,
        buttonLink,
        phoneContact,
        whatsappContact,
        image,
        altText,
        offerCourses,
        isActive
      }`,
      revalidate: process.env.NODE_ENV === "development" ? 60 : 3600,
      tags: ["popupBanner"],
    });
  } catch (err) {
    console.error("Failed to fetch popup banner from Sanity:", err);
  }

  let posterUrl = "/images/ads/inquiry-poster.png";
  if (bannerData?.image) {
    const url = imageUrl(bannerData.image, { width: 800, quality: 85, format: "webp" });
    if (url) posterUrl = url;
  }

  return {
    title: bannerData?.title,
    offerBadge: bannerData?.offerBadge,
    offerDateText: bannerData?.offerDateText,
    endDate: bannerData?.endDate,
    step1Text: bannerData?.step1Text,
    step2Text: bannerData?.step2Text,
    buttonText: bannerData?.buttonText,
    buttonLink: bannerData?.buttonLink,
    phoneContact: bannerData?.phoneContact || "+91 9713300123",
    whatsappContact: bannerData?.whatsappContact || "919713300123",
    posterUrl,
    posterAlt: bannerData?.altText || "Aakar IAS Academy — Admission Open 2026-27",
    offerCourses: bannerData?.offerCourses,
    isActive: bannerData?.isActive ?? true,
  };
});
