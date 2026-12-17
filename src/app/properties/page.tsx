"use client";
import { useState, useEffect, useCallback, Suspense, Fragment } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, SearchX, MessageCircle } from "lucide-react";
import { PropertyCard, PropertyCardSkeleton } from "@/components/property/PropertyCard";
import { PropertyFilters, type PropertyFilterState as FiltersType } from "@/components/property/PropertyFilters";
import { AdBanner, AdInFeed } from "@/components/ads/GoogleAdsense";
import { createClient } from "@/lib/supabase/client";
import { parsePriceParam } from "@/lib/listing-helpers";
import { PRICE_RANGES } from "@/lib/constants";
import type { Property } from "@/types";

const PAGE_SIZE = 12;

/** A price band is only honoured when it is one of the bands the filter
 *  panel offers; a hand-edited value falls back to "any" (no price
 *  filter) instead of reaching the query as NaN. */
function validPriceRange(raw: string | null): string {
  if (!raw) return "any";
  return PRICE_RANGES.some((r) => r.value === raw) ? raw : "any";
}

function PropertiesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState<FiltersType>({
    search: searchParams.get("search") || "",
    area: (searchParams.get("area") || "all") as FiltersType["area"],
    type: (searchParams.get("type") || "all") as FiltersType["type"],
    priceRange: validPriceRange(searchParams.get("priceRange")),
    purpose: (searchParams.get("purpose") as FiltersType["purpose"]) || "all",
  });

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("properties")
        .select(`*, agent:users!agent_id(id,name,phone,whatsapp,is_verified)`, { count: "exact" })
        .eq("is_available", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (filters.area !== "all") query = query.eq("area", filters.area);
      if (filters.type !== "all") query = query.eq("type", filters.type);
      if (filters.purpose !== "all") query = query.eq("purpose", filters.purpose);
      const term = filters.search.replace(/[%_,()\\]/g, " ").trim().slice(0, 80); if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,area.ilike.%${term}%`);
      if (filters.priceRange !== "any") {
        const [rawMin, rawMax] = filters.priceRange.split("-");
        const min = parsePriceParam(rawMin);
        const max = parsePriceParam(rawMax);
        if (min !== undefined) query = query.gte("price", min);
        if (max !== undefined) query = query.lte("price", max);
      }

      const from = (page - 1) * PAGE_SIZE;
      query = query.range(from, from + PAGE_SIZE - 1);

      const { data, count, error } = await query;
      if (error) throw error;
      setProperties(data || []);
      setTotal(count || 0);
    } catch (err) {
      console.error("Error fetching properties:", err);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [supabase, filters, page]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleFilterChange = (newFilters: FiltersType) => {
    setFilters(newFilters);
    setPage(1);
  };

  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">All listings</h1>
        <p className="text-sm text-muted mt-1">
          {loading ? "Loading listings…" : `${total.toLocaleString()} ${total === 1 ? "property" : "properties"} for rent and sale in Osogbo`}
        </p>
      </div>

      <PropertyFilters
        filters={filters}
        onChange={handleFilterChange}
        onClear={() => setFilters({ search: "", area: "all", type: "all", priceRange: "any", purpose: "all" })}
        total={total}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-line mt-8">
          <span className="w-14 h-14 bg-page rounded-full flex items-center justify-center mx-auto mb-4">
            <SearchX className="w-7 h-7 text-muted" />
          </span>
          <h3 className="text-lg font-semibold text-ink">No listings match your search</h3>
          <p className="text-sm text-muted mt-1 max-w-sm mx-auto">
            Try a different area or price range — or post a request and let agents in Osogbo come to you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
            <button onClick={() => setFilters({ search: "", area: "all", type: "all", priceRange: "any", purpose: "all" })}
              className="btn-outline">Clear all filters</button>
            <Link href="/requests" className="btn-primary">
              <MessageCircle className="w-4 h-4" /> Post a request
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {properties.map((p, i) => (
              <Fragment key={p.id}>
                <PropertyCard property={p} />
                {(i + 1) % 6 === 0 && <AdInFeed key={`ad-${i}`} />}
              </Fragment>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}
                className="btn-outline px-3.5 py-2" aria-label="Previous page">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 2).map((n) => (
                <button key={n} onClick={() => setPage(n)}
                  className={`w-10 h-10 rounded-lg text-sm font-semibold transition-colors ${
                    n === page ? "bg-brand-700 text-white" : "bg-white border border-line text-body hover:border-muted"
                  }`}>
                  {n}
                </button>
              ))}
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}
                className="btn-outline px-3.5 py-2" aria-label="Next page">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      <AdBanner />
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="container-x py-8"><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">{Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}</div></div>}>
      <PropertiesContent />
    </Suspense>
  );
}
