"use client";

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

/**
 * Dispatches custom analytics events to GA4 (gtag) and GTM (dataLayer).
 */
export function trackEvent(eventName: string, params: AnalyticsParams = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    gtag?: (cmd: string, name: string, p: AnalyticsParams) => void;
    dataLayer?: Array<Record<string, unknown>>;
  };
  if (typeof w.gtag === "function") {
    w.gtag("event", eventName, params);
  }
  if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event: eventName, ...params });
  }
}
