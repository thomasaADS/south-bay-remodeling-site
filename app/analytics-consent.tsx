"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import styles from "./analytics-consent.module.css";

const preferenceKey = "forma_analytics_consent_v1";
const denied = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;

type Choice = "granted" | "denied";
type GoogleConsent = (command: "consent", action: "update", state: typeof denied) => void;
type ClarityConsent = (command: "consentv2", state: { ad_Storage: "denied"; analytics_Storage: "denied" }) => void;

function revokeActiveTags() {
  const w = window as Window & { gtag?: GoogleConsent; clarity?: ClarityConsent };
  // Stop consent-dependent storage in the current document before reloading
  // without the container. The GTM workspace must also honor these signals.
  try { w.gtag?.("consent", "update", denied); } catch { /* reload remains the gate */ }
  try { w.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" }); } catch { /* reload remains the gate */ }
}

const consentBootstrap = `
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
window.gtag('consent', 'default', ${JSON.stringify(denied)});
window.gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
`;

export function AnalyticsConsent({ containerSnippet }: { containerSnippet: string }) {
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [show, setShow] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    function readChoice() {
      let value: Choice | null = null;
      try {
        const stored = window.localStorage.getItem(preferenceKey);
        if (stored === "granted" || stored === "denied") value = stored;
      } catch { /* no readable preference means no analytics */ }
      setChoice(value);
      setShow(value === null);
      setReady(true);
    }
    readChoice();

    function handleStorage(event: StorageEvent) {
      if (event.key !== preferenceKey && event.key !== null) return;
      // A setting changed in another tab; discard the current document so it
      // cannot continue running tags after the visitor withdraws.
      if (event.newValue !== "granted") revokeActiveTags();
      window.location.reload();
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function choose(value: Choice) {
    if (value === "denied") revokeActiveTags();
    try {
      window.localStorage.setItem(preferenceKey, value);
      if (window.localStorage.getItem(preferenceKey) !== value) throw new Error("Preference was not saved");
    } catch {
      // Fail closed for analytics; do not start tags without persisted consent.
      setError(true);
      if (value === "denied" && choice !== "granted") {
        setChoice("denied");
      }
      return;
    }
    if (value === choice) {
      setShow(false);
      setError(false);
      return;
    }
    // Start a fresh document, not GTM in this document: events queued before
    // consent must not be replayed when the visitor opts in.
    window.location.reload();
  }

  if (!ready) return null;

  return (
    <>
      {choice === "granted" && (
        <Script id="forma-consented-google-tag-manager" strategy="afterInteractive">
          {consentBootstrap + containerSnippet}
        </Script>
      )}
      <div className={styles.settings}>
        <button type="button" onClick={() => setShow(true)} aria-expanded={show}>
          Cookie preferences
        </button>
      </div>
      {show && (
        <section className={styles.banner} aria-labelledby="forma-consent-title">
          <h2 id="forma-consent-title">Privacy preferences</h2>
          <p>Optional analytics, including Google Analytics and Microsoft Clarity session recordings and heatmaps, help us improve this website. Choose whether to allow them. Your choice will not affect your ability to request a consultation.</p>
          <p className={styles.note}>Changing your preference reloads this page. <Link href="/privacy-policy">Privacy policy</Link></p>
          <div className={styles.actions}>
            <button type="button" onClick={() => choose("denied")}>Reject optional analytics</button>
            <button type="button" onClick={() => choose("granted")}>Allow optional analytics</button>
          </div>
          {error && <p role="alert">We could not save your preference. Optional analytics are not enabled without a saved permission. If you previously allowed analytics, clear this site&apos;s stored data and reload to withdraw that permission.</p>}
        </section>
      )}
    </>
  );
}
