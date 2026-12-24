"use client";

import Script from "next/script";
import { useState, useSyncExternalStore } from "react";

const GA_ID_REGEX = /^G-[A-Z0-9]{6,16}$/;
const CONSENT_STORAGE_KEY = "joshytravels_analytics_consent";

type ConsentValue = "granted" | "denied" | "unknown";

function subscribeConsent(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getConsentSnapshot(): ConsentValue {
  try {
    const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (saved === "granted" || saved === "denied") return saved;
  } catch {
    // Ignore storage access errors
  }
  return "unknown";
}

function getServerConsentSnapshot(): ConsentValue {
  return "denied";
}

interface GoogleAnalyticsProps {
  measurementId?: string;
}

export default function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  const validId =
    measurementId && GA_ID_REGEX.test(measurementId) ? measurementId : "";
  const storedConsent = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot
  );
  const [overrideConsent, setOverrideConsent] = useState<ConsentValue | null>(
    null
  );
  const effectiveConsent = overrideConsent ?? storedConsent;

  if (!validId) return null;

  const handleDecision = (choice: "granted" | "denied") => {
    setOverrideConsent(choice);
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage write errors
    }
  };

  return (
    <>
      {effectiveConsent === "granted" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
              validId
            )}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${validId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}

      {effectiveConsent === "unknown" && (
        <aside
          aria-label="Analytics cookie preference"
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-40 rounded-2xl bg-zinc-950/95 backdrop-blur-xl border border-white/15 p-4 shadow-2xl text-xs text-white/80"
        >
          <p className="leading-relaxed mb-3">
            We use optional privacy-friendly analytics to improve tour guides and pages. Analytics remain disabled unless you accept.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleDecision("granted")}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-gold text-black font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handleDecision("denied")}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-white/20 text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              Decline
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
