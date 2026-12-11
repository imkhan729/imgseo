import { useEffect, useState } from "react";

const KEY = "imgseo-consent-v1";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === "granted") {
        window.gtag?.("consent", "update", { analytics_storage: "granted" });
      } else if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (granted: boolean) => {
    try {
      window.localStorage.setItem(KEY, granted ? "granted" : "denied");
    } catch {
      /* ignore */
    }
    window.gtag?.("consent", "update", {
      analytics_storage: granted ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:inset-x-6"
    >
      <p className="text-sm leading-6 text-slate-700">
        We use Google Analytics cookies to understand which tools people use. Your images are
        processed in your browser and are not uploaded.{" "}
        <a href="/privacy" className="font-semibold text-violet-700 underline">
          Privacy policy
        </a>
      </p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => choose(true)}
          className="rounded-full bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-500"
        >
          Accept analytics
        </button>
        <button
          onClick={() => choose(false)}
          className="rounded-full border border-slate-300 px-5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Reject
        </button>
      </div>
    </div>
  );
}
