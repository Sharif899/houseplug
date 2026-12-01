// Shared listing constants for the UI.
//
// The source of truth for areas and property types is @/types (same values
// the database CHECK constraints and the listing-helpers tests assert).
// This module re-exports them for pages and components, plus PRICE_RANGES:
// the price bands the listing filters use. The bands are the same ones the
// base filters used (Any Price, Under ₦100k, ₦100k–₦300k, ₦300k–₦600k,
// ₦600k–₦1M, Above ₦1M); each value is a "min-max" string the listings
// page splits back into numbers, with "any" meaning no price filter.
import { OSOGBO_AREAS, PROPERTY_TYPES } from "@/types";

export { OSOGBO_AREAS, PROPERTY_TYPES };

export interface PriceRange {
  value: string;
  label: string;
}

export const PRICE_RANGES: PriceRange[] = [
  { value: "any",           label: "Any Price" },
  { value: "-100000",       label: "Under ₦100k" },
  { value: "100000-300000", label: "₦100k–₦300k" },
  { value: "300000-600000", label: "₦300k–₦600k" },
  { value: "600000-1000000", label: "₦600k–₦1M" },
  { value: "1000000-",      label: "Above ₦1M" },
];
