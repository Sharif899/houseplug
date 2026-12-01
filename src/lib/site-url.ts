/**
 * site-url.ts — the one place the public site URL is resolved.
 *
 * The live site is osogborent.com. NEXT_PUBLIC_APP_URL overrides it when
 * set (local dev uses http://localhost:3000). The fallback is never
 * houseplug.ng, and a value pointing at houseplug.ng is ignored too.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (raw && !raw.includes("houseplug.ng")) {
    return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  }
  return "https://osogborent.com";
}
