"use client";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { OSOGBO_AREAS, PROPERTY_TYPES, PRICE_RANGES } from "@/lib/constants";
import type { OsogboArea, PropertyType, ListingPurpose } from "@/types";

// The filter state this component manages. It is deliberately separate
// from the PropertyFilters interface in @/types (min/max price fields
// used by the listing helpers): "all" means no filter on that field,
// and priceRange is one of the PRICE_RANGES values ("any" = no filter).
export interface PropertyFilterState {
  search: string;
  area: OsogboArea | "all";
  type: PropertyType | "all";
  purpose: ListingPurpose | "all";
  priceRange: string;
}

interface PropertyFiltersProps {
  filters: PropertyFilterState;
  onChange: (filters: PropertyFilterState) => void;
  onClear: () => void;
  total?: number;
  className?: string;
}

export function PropertyFilters({ filters, onChange, onClear, total, className = "" }: PropertyFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);
  const activeCount =
    (filters.area !== "all" ? 1 : 0) +
    (filters.type !== "all" ? 1 : 0) +
    (filters.priceRange !== "any" ? 1 : 0) +
    (filters.purpose !== "all" ? 1 : 0);

  return (
    <div className={`bg-white rounded-xl border border-line shadow-card ${className}`}>
      <div className="p-4 sm:p-5">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by area, street, or title…"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              className="input pl-10"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
            className="btn-outline relative"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {activeCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-brand-600 text-white text-[11px] rounded-full flex items-center justify-center font-semibold">
                {activeCount}
              </span>
            )}
          </button>
          {activeCount > 0 && (
            <button onClick={onClear} className="flex items-center gap-1 text-sm font-medium text-muted hover:text-red-600 transition-colors px-1">
              <X className="w-4 h-4" /> Clear
            </button>
          )}
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5 mt-4 border-t border-line animate-fade-in">
            <div>
              <label htmlFor="filter-area" className="label">Area</label>
              <select
                id="filter-area"
                value={filters.area}
                onChange={(e) => onChange({ ...filters, area: e.target.value as PropertyFilterState["area"] })}
                className="input"
              >
                <option value="all">All Areas</option>
                {OSOGBO_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="filter-type" className="label">Property Type</label>
              <select
                id="filter-type"
                value={filters.type}
                onChange={(e) => onChange({ ...filters, type: e.target.value as PropertyFilterState["type"] })}
                className="input"
              >
                <option value="all">All Types</option>
                {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="filter-price" className="label">Price Range</label>
              <select
                id="filter-price"
                value={filters.priceRange}
                onChange={(e) => onChange({ ...filters, priceRange: e.target.value })}
                className="input"
              >
                <option value="any">Any Price</option>
                {PRICE_RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="filter-purpose" className="label">Rent or Sale</label>
              <select
                id="filter-purpose"
                value={filters.purpose}
                onChange={(e) => onChange({ ...filters, purpose: e.target.value as PropertyFilterState["purpose"] })}
                className="input"
              >
                <option value="all">Rent &amp; Sale</option>
                <option value="rent">For Rent</option>
                <option value="sale">For Sale</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
