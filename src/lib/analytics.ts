export const GA_MEASUREMENT_ID = "G-E9G1L4VK9V";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

function isEnabled() {
  return (
    typeof window !== "undefined" &&
    import.meta.env.PROD &&
    !/localhost|127\.0\.0\.1/.test(window.location.hostname)
  );
}

export function initAnalytics() {
  if (initialized || !isEnabled()) return;
  initialized = true;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  const gtag: (...args: unknown[]) => void = (...args) => {
    window.dataLayer!.push(args);
  };
  window.gtag = gtag;

  gtag("js", new Date());
  // Enhanced measurement is enabled in the GA4 property; send_page_view handled manually for SPA.
  gtag("config", GA_MEASUREMENT_ID, {
    send_page_view: true,
    page_path: window.location.pathname + window.location.search,
  });
}

export function trackPageView(path: string) {
  if (!initialized || typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "page_view", {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

/** Generic GA4 event helper. Never send file names or document contents. */
export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (!initialized || typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", name, params);
}
