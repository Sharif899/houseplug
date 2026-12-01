"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

// ── Load AdSense script (place in <head> via root layout) ──
export function GoogleAdsense({ clientId }: { clientId?: string }) {
  if (!clientId) return null;
  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}

// ── Individual ad unit ─────────────────────────────────────
// When no AdSense client ID is configured, render nothing.
// The old version showed a dashed gold "Advertisement" placeholder
// box on every page, which made the live site look unfinished.
interface AdUnitProps {
  slot: string;
  format?: "auto" | "rectangle" | "horizontal" | "vertical";
  className?: string;
  label?: string;
}

export function AdUnit({ slot, format = "auto", className = "", label = "Advertisement" }: AdUnitProps) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const insRef = useRef<HTMLModElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !clientId) return;
    try { (window as any).adsbygoogle = (window as any).adsbygoogle || []; (window as any).adsbygoogle.push({}); }
    catch {}

    // If the ad never fills, hide the slot instead of leaving an empty
    // box on the page. AdSense marks the unit "filled" or "unfilled";
    // an ad blocker leaves it unmarked with no iframe, which is also
    // hidden once the wait runs out.
    let checks = 0;
    const timer = window.setInterval(() => {
      const el = insRef.current;
      checks += 1;
      if (!el) { window.clearInterval(timer); return; }
      const status = el.getAttribute("data-ad-status");
      if (status === "filled" || el.querySelector("iframe")) {
        window.clearInterval(timer);
        return;
      }
      if (status === "unfilled" || checks >= 10) {
        window.clearInterval(timer);
        setVisible(false);
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [clientId]);

  if (!clientId || !visible) return null;

  return (
    <div className={className}>
      <p className="text-[10px] text-center text-muted font-semibold uppercase tracking-wider mb-1">{label}</p>
      <ins ref={insRef} className="adsbygoogle block" style={{ display: "block" }}
        data-ad-client={clientId} data-ad-slot={slot}
        data-ad-format={format} data-full-width-responsive="true" />
    </div>
  );
}

// ── Preset variants ────────────────────────────────────────

/** 728×90 horizontal banner */
export function AdBanner({ className }: { className?: string }) {
  return <AdUnit slot="1234567890" format="horizontal" className={`my-6 ${className ?? ""}`} label="Advertisement" />;
}

/** 300×250 sidebar rectangle */
export function AdSidebar({ className }: { className?: string }) {
  return <AdUnit slot="0987654321" format="rectangle" className={className} label="Advertisement" />;
}

/** Responsive in-feed / in-article */
export function AdInFeed({ className }: { className?: string }) {
  return <AdUnit slot="1122334455" format="auto" className={`col-span-full ${className ?? ""}`} label="Sponsored" />;
}

/** In-article (highest RPM) */
export function AdInArticle({ className }: { className?: string }) {
  return <AdUnit slot="5544332211" format="auto" className={`my-8 ${className ?? ""}`} label="Advertisement" />;
}
