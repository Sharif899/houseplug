/**
 * listing-helpers.ts — pure helpers extracted VERBATIM from the houseplug
 * pages and route handlers so the logic can be unit-tested without Supabase.
 *
 * Nothing here is new behaviour. Every function is copied line-for-line from
 * the file named above it; the pages and routes still contain their own
 * inline copies. To make these tests cover the live code paths, the pages
 * should import these helpers instead of duplicating the logic:
 *   - src/app/properties/page.tsx  -> buildPageUrl, clampPage, listingTitle, parsePriceParam
 *   - src/app/dashboard/page.tsx   -> computeDashboardStats
 *   - src/app/api/properties/[id]/delete/route.ts -> extractStoragePaths
 *   - src/components/property/PropertyFilters.tsx  -> countActiveFilters, PRICE_RANGES,
 *     findPriceRangeByValue, parsePriceRangeValue
 *   - src/app/dashboard/new-listing/page.tsx -> buildListingSlug, buildListingLocation,
 *     buildStorageUploadPath, validateListingForm, validateImageBatch, reviewPriceLabel
 *   - src/app/requests/page.tsx -> filterRequests, normalizeRequestWhatsApp, validateRequestForm
 *
 * Style matches the repo: plain functions, erasable TypeScript only
 * (interfaces and type aliases, no enums), runnable with node --test.
 *
 * The pages now import these helpers for the paths they cover, so the
 * tests cover live behaviour, not copies:
 *   - src/app/properties/page.tsx  -> parsePriceParam (price filter)
 *   - src/app/requests/page.tsx    -> submitPropertyRequest
 *   - src/app/dashboard/verification/page.tsx -> validateVerificationForm,
 *     submitVerificationRequest
 */
import { slugify } from "./utils.ts";
import type { SupabaseClient } from "@supabase/supabase-js";

// ── src/app/properties/page.tsx ──────────────────────────────────────────

/** Build the /properties URL for a page of results, keeping the current
 *  filters and replacing any existing page param. */
export function buildPageUrl(sp: Record<string, string | undefined>, page: number): string {
  const params = new URLSearchParams();
  Object.entries(sp).forEach(([k, v]) => { if (v && k !== "page") params.set(k, v); });
  params.set("page", String(page));
  return `/properties?${params.toString()}`;
}

/** Page number from the ?page= param. Page 1 is the floor; a
 *  non-numeric value falls back to 1 instead of becoming NaN. */
export function clampPage(raw: string | undefined): number {
  const n = parseInt(raw || "1", 10);
  return Number.isNaN(n) ? 1 : Math.max(1, n);
}

/** Heading for the listings page, from the active filters. Precedence in the
 *  original code: area beats everything, "shop" beats purpose. */
export function listingTitle(sp: Record<string, string | undefined>): string {
  let title = "All Properties in Osogbo";
  if (sp.purpose === "rent")  title = "Properties for Rent in Osogbo";
  if (sp.purpose === "sale")  title = "Properties for Sale in Osogbo";
  if (sp.type === "shop")     title = "Shops for Rent in Osogbo";
  if (sp.area)                title = `Properties in ${sp.area}, Osogbo`;
  return title;
}

/** Parse a ?minPrice= / ?maxPrice= param. Returns undefined when the param
 *  is absent (no filter applied), non-numeric, or negative — those values
 *  are ignored instead of reaching the query as NaN (issue 08). */
export function parsePriceParam(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!/^-?\d+$/.test(trimmed)) return undefined;
  const n = parseInt(trimmed, 10);
  if (n < 0) return undefined;
  return n;
}

// ── src/app/dashboard/page.tsx ───────────────────────────────────────────

export interface DashboardPropertyLike {
  is_available: boolean;
  is_featured: boolean;
  views?: number | null;
}

/** The four stat tiles on the agent dashboard. */
export function computeDashboardStats(props: DashboardPropertyLike[]): {
  total: number; active: number; featured: number; views: number;
} {
  return {
    total:    props.length,
    active:   props.filter(p => p.is_available).length,
    featured: props.filter(p => p.is_featured).length,
    views:    props.reduce((s, p) => s + (p.views || 0), 0),
  };
}

// ── src/app/api/properties/[id]/delete/route.ts ──────────────────────────

/** Turn stored image URLs into Supabase storage paths for deletion.
 *  URLs that do not contain "property-images/" are dropped. */
export function extractStoragePaths(imageUrls: string[] | undefined | null): string[] {
  if (!imageUrls?.length) return [];
  return imageUrls
    .map((u: string) => { const m = u.match(/property-images\/(.+)$/); return m ? m[1] : null; })
    .filter(Boolean) as string[];
}

// ── src/components/property/PropertyFilters.tsx ───────────────────────────

export interface PriceRange {
  label: string;
  min: number | undefined;
  max: number | undefined;
}

/** The price bands offered by the filter panel. */
export const PRICE_RANGES: PriceRange[] = [
  { label: "Any Price",    min: undefined, max: undefined },
  { label: "Under ₦100k",  min: undefined, max: 100000 },
  { label: "₦100k–₦300k", min: 100000,    max: 300000 },
  { label: "₦300k–₦600k", min: 300000,    max: 600000 },
  { label: "₦600k–₦1M",   min: 600000,    max: 1000000 },
  { label: "Above ₦1M",    min: 1000000,   max: undefined },
];

/** Find the price band whose select value is `value` ("min-max", either side
 *  empty when unbounded), e.g. "100000-300000" -> the ₦100k–₦300k band. */
export function findPriceRangeByValue(value: string): PriceRange | undefined {
  return PRICE_RANGES.find(r => `${r.min ?? ""}-${r.max ?? ""}` === value);
}

/** Split a price-band select value ("min-max") the way the filter's
 *  onChange handler does: either side becomes undefined when empty. */
export function parsePriceRangeValue(value: string): { min: string | undefined; max: string | undefined } {
  const [mn, mx] = value.split("-");
  return { min: mn || undefined, max: mx || undefined };
}

/** How many filters are active. Price min+max together count as one. */
export function countActiveFilters(cur: { type: string; purpose: string; area: string; min: string; max: string }): number {
  return [cur.type, cur.purpose, cur.area, cur.min || cur.max].filter(Boolean).length;
}

// ── src/app/dashboard/new-listing/page.tsx ────────────────────────────────

export interface ListingFormInput {
  title: string;
  price: string;
  area: string;
  description: string;
}

/** Required-field check from publish(). Returns the error shown to the
 *  agent, or null when the form can be submitted. NOTE: it does not check
 *  that price is numeric — parseInt("abc") would be NaN on insert. */
export function validateListingForm(form: ListingFormInput): string | null {
  if (!form.title || !form.price || !form.area || !form.description) return "Fill all required fields.";
  return null;
}

/** Slug for a new listing: title + area + timestamp, slugified. The
 *  timestamp is a parameter so tests are deterministic; the page passes
 *  Date.now(). */
export function buildListingSlug(title: string, area: string, timestamp: number): string {
  return slugify(`${title}-${area}-${timestamp}`);
}

/** Stored location string for a listing. */
export function buildListingLocation(area: string): string {
  return `${area}, Osogbo`;
}

/** Storage path for one uploaded photo. The extension keeps its original
 *  case and a name with no dot becomes its own "extension" — both are the
 *  current behaviour, not a fix. */
export function buildStorageUploadPath(propertyId: string, timestamp: number, fileName: string): string {
  const ext = fileName.split(".").pop();
  return `properties/${propertyId}/${timestamp}.${ext}`;
}

export interface PickedFileLike {
  name: string;
  size: number;
}

/** Image rules from addImages(): at most 10 photos in total, each under
 *  5 MiB. Exceeding 10 rejects the whole batch with an error; oversized
 *  files are silently dropped. Exactly 5 MiB is rejected (strict <). */
export function validateImageBatch(
  existingCount: number,
  picked: PickedFileLike[],
): { accepted: PickedFileLike[]; error: string | null } {
  if (existingCount + picked.length > 10) return { accepted: [], error: "Max 10 images." };
  const valid = picked.filter(f => f.size < 5 * 1024 * 1024);
  return { accepted: valid, error: null };
}

/** Price line shown on the review step. NOTE: toLocaleString() uses the
 *  runtime default locale, so the grouping separator follows the server. */
export function reviewPriceLabel(price: string, purpose: "rent" | "sale", pricePeriod: "monthly" | "yearly"): string {
  return `₦${parseInt(price || "0").toLocaleString()}${purpose === "rent" ? `/${pricePeriod === "monthly" ? "mo" : "yr"}` : ""}`;
}

// ── src/app/requests/page.tsx ─────────────────────────────────────────────

export type RequestFilter = "all" | "house" | "apartment" | "shop" | "office" | "land" | "urgent";

export interface RequestLike {
  type: string;
  urgency: string;
}

/** Filter the request board. "urgent" filters by urgency, anything else
 *  filters by property type. All five property types have a filter button
 *  (office and land were added with the real-data Request Board fix). */
export function filterRequests<T extends RequestLike>(requests: T[], filter: RequestFilter): T[] {
  if (filter === "all") return requests;
  if (filter === "urgent") return requests.filter(r => r.urgency === "urgent");
  return requests.filter(r => r.type === filter);
}

/** WhatsApp numbers are stored digits-only. */
export function normalizeRequestWhatsApp(whatsapp: string): string {
  return whatsapp.replace(/\D/g, "");
}

/** Required-field check from the request form. Returns the error shown to
 *  the visitor, or null when the form can be submitted. */
export function validateRequestForm(form: { whatsapp: string; area: string; type: string }): string | null {
  if (!form.whatsapp || !form.area || !form.type) return "Please fill in WhatsApp number, area, and property type.";
  return null;
}

export interface PropertyRequestFormInput {
  name: string;
  whatsapp: string;
  type: string;
  purpose: string;
  area: string;
  budget_min: string;
  budget_max: string;
  bedrooms: string;
  timeline: string;
  description: string;
  urgency: string;
}

/** Submit a property request. Returns ok only when the insert actually
 *  succeeded. On failure it returns the exact error message to show, and
 *  the caller keeps the form visible — a failed insert is never reported
 *  as a success (issue 02). */
export async function submitPropertyRequest(
  client: SupabaseClient,
  form: PropertyRequestFormInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const validationError = validateRequestForm(form);
  if (validationError) return { ok: false, error: validationError };

  const { error } = await client.from("property_requests").insert({
    name: form.name,
    whatsapp: normalizeRequestWhatsApp(form.whatsapp),
    type: form.type,
    purpose: form.purpose,
    area: form.area,
    budget_min: form.budget_min ? parseInt(form.budget_min, 10) : null,
    budget_max: form.budget_max ? parseInt(form.budget_max, 10) : null,
    bedrooms: form.bedrooms || null,
    timeline: form.timeline || null,
    description: form.description || null,
    urgency: form.urgency,
    is_fulfilled: false,
  });

  if (error) {
    console.error("Failed to submit request:", error);
    return { ok: false, error: "Could not submit your request, please try again" };
  }
  return { ok: true };
}

// ── src/app/dashboard/verification/page.tsx ───────────────────────────────

export type VerificationIdType =
  | "national_id"
  | "drivers_licence"
  | "voters_card"
  | "passport"
  | "cac";

/** ID documents an agent can verify with. The labels are what the
 *  verification page shows; the values match the database CHECK. */
export const VERIFICATION_ID_TYPES: { value: VerificationIdType; label: string }[] = [
  { value: "national_id", label: "National ID (NIN)" },
  { value: "drivers_licence", label: "Driver's licence" },
  { value: "voters_card", label: "Voter's card" },
  { value: "passport", label: "International passport" },
  { value: "cac", label: "CAC business registration" },
];

export interface VerificationFormInput {
  full_name: string;
  business_name: string;
  phone: string;
  id_type: VerificationIdType | "";
  id_number: string;
  business_address: string;
  notes: string;
}

/** Required-field check for the verification request form. Returns the
 *  error shown to the agent, or null when the form can be submitted. */
export function validateVerificationForm(form: VerificationFormInput): string | null {
  if (!form.full_name || !form.phone || !form.id_type || !form.id_number)
    return "Fill in your full name, phone, ID type and ID number.";
  return null;
}

/** Submit a verification request for admin review. Returns ok only when
 *  the insert actually succeeded. On failure it returns the exact error
 *  message to show — a failed insert is never reported as a success. */
export async function submitVerificationRequest(
  client: SupabaseClient,
  userId: string,
  form: VerificationFormInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const validationError = validateVerificationForm(form);
  if (validationError) return { ok: false, error: validationError };

  const { error } = await client.from("verification_requests").insert({
    user_id: userId,
    full_name: form.full_name,
    business_name: form.business_name || null,
    phone: form.phone,
    id_type: form.id_type,
    id_number: form.id_number,
    business_address: form.business_address || null,
    notes: form.notes || null,
    status: "pending",
  });

  if (error) {
    console.error("Failed to submit verification request:", error);
    return { ok: false, error: "Could not submit your verification request, please try again" };
  }
  return { ok: true };
}
