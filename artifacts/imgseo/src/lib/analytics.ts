declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** Send a GA4 event. No filenames or personal data — tool name / counts only. */
export function track(event: string, params: Record<string, string | number> = {}) {
  try {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", event, params);
    }
  } catch {
    /* analytics must never break a tool */
  }
}

export function trackToolUsed(tool: string, fileCount?: number) {
  track("tool_used", fileCount ? { tool, file_count: fileCount } : { tool });
}

export function trackDownload(tool: string, fileCount?: number) {
  track("download_complete", fileCount ? { tool, file_count: fileCount } : { tool });
}
