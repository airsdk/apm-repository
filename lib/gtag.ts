export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function callGtag(...args: unknown[]): void {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined") {
    return;
  }
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // Google gtag.js expects the raw Arguments object in dataLayer
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
  window.gtag(...args);
}

export function pageview(url: string): void {
  callGtag("config", GA_MEASUREMENT_ID, {
    page_path: url,
  });
}

export function trackSearch(searchTerm: string, packageType?: string): void {
  const trimmed = searchTerm.trim();
  if (!trimmed) return;
  callGtag("event", "search", {
    search_term: trimmed,
    ...(packageType && packageType !== "all"
      ? { package_type: packageType }
      : {}),
  });
}
