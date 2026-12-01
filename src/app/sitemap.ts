import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 3600;

const STATIC_ENTRIES: MetadataRoute.Sitemap = [
  { url: "", changeFrequency: "daily", priority: 1.0 },
  { url: "/properties", changeFrequency: "hourly", priority: 0.9 },
  { url: "/properties?purpose=rent", changeFrequency: "hourly", priority: 0.9 },
  { url: "/properties?purpose=sale", changeFrequency: "hourly", priority: 0.9 },
  { url: "/properties?type=shop", changeFrequency: "hourly", priority: 0.8 },
  { url: "/requests", changeFrequency: "daily", priority: 0.8 },
  { url: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { url: "/blog/cheap-houses-in-osogbo", changeFrequency: "monthly", priority: 0.8 },
  { url: "/blog/shops-for-rent-in-osogbo", changeFrequency: "monthly", priority: 0.8 },
  { url: "/blog/best-areas-to-live-in-osogbo", changeFrequency: "monthly", priority: 0.8 },
  { url: "/blog/property-prices-osogbo-2024", changeFrequency: "monthly", priority: 0.8 },
  { url: "/auth/login", changeFrequency: "monthly", priority: 0.3 },
  { url: "/auth/signup", changeFrequency: "monthly", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE = getSiteUrl();
  const urls: MetadataRoute.Sitemap = STATIC_ENTRIES.map((e) => ({
    ...e,
    url: `${BASE}${e.url}`,
  }));

  // Live property detail pages, so a new listing enters the sitemap
  // without waiting for a crawl. The fetch is best-effort: if the
  // database is unreachable (or the env is missing at build time), the
  // sitemap still serves the static list instead of failing the build.
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data, error } = await supabase
        .from("properties")
        .select("slug, updated_at")
        .eq("is_available", true)
        .order("updated_at", { ascending: false })
        .limit(5000);
      if (!error && data) {
        for (const p of data) {
          urls.push({
            url: `${BASE}/properties/${p.slug}`,
            lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
            changeFrequency: "weekly",
            priority: 0.8,
          });
        }
      } else if (error) {
        console.error("Sitemap: could not load property URLs:", error.message);
      }
    }
  } catch (err) {
    console.error("Sitemap: could not load property URLs, using the static list:", err);
  }

  return urls;
}
