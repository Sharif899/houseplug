"use client";
import Link from "next/link";
import { useState } from "react";
import {
  MapPin, BedDouble, Bath, Ruler, Heart, Phone, MessageCircle,
  Home, Building2, Store, Briefcase, LandPlot, Star, BadgeCheck,
} from "lucide-react";
import { getPropertyPlaceholder } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Property } from "@/types";

interface PropertyCardProps {
  property: Property;
  variant?: "default" | "compact";
}

const typeIcon = {
  house:     { Icon: Home,      label: "House" },
  apartment: { Icon: Building2, label: "Apartment" },
  shop:      { Icon: Store,     label: "Shop" },
  office:    { Icon: Briefcase, label: "Office" },
  land:      { Icon: LandPlot,  label: "Land" },
} as const;

export function PropertyCard({ property: p, variant = "default" }: PropertyCardProps) {
  const [saved, setSaved] = useState(false);
  const [imgError, setImgError] = useState(false);
  const image = p.images?.[0] || getPropertyPlaceholder(p.type);
  const type = typeIcon[p.type] ?? typeIcon.house;
  const phone = p.agent?.whatsapp || p.agent?.phone;
  const waNumber = phone ? (phone.startsWith("234") ? phone : phone.replace(/^0/, "234")) : null;

  return (
    <article className="card flex flex-col group">
      <Link href={`/properties/${p.slug}`} className="block relative">
        <div className="relative aspect-[16/10] overflow-hidden bg-line">
          <img
            src={imgError ? getPropertyPlaceholder(p.type) : image}
            alt={p.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
            onError={() => setImgError(true)}
          />
          <span className="price-badge">
            ₦{p.price.toLocaleString()}{p.purpose === "rent" && <span className="font-medium text-muted">/yr</span>}
          </span>
          <span className="absolute top-3 right-3 flex items-center gap-1.5">
            {p.is_featured && (
              <span className="badge-featured"><Star className="w-3 h-3 fill-current" />Featured</span>
            )}
            <span className={cn("badge", p.purpose === "rent" ? "badge-rent" : "badge-sale")}>
              {p.purpose === "rent" ? "For Rent" : "For Sale"}
            </span>
          </span>
        </div>
      </Link>

      {/* Single save control — the overlay button is the only one */}
      <button
        onClick={() => setSaved(!saved)}
        aria-label={saved ? "Remove from saved" : "Save this property"}
        className={cn(
          "absolute top-3 right-3 translate-y-14 flex items-center justify-center w-8 h-8 rounded-full shadow-sm transition-all",
          saved ? "bg-red-500 text-white" : "bg-white text-ink hover:text-red-500"
        )}
      >
        <Heart className={cn("w-4 h-4", saved && "fill-current")} />
      </button>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="badge-type">
            <type.Icon className="w-3.5 h-3.5 text-brand-600" />
            {type.label}
          </span>
          {p.created_at && (
            <span className="text-xs text-faint">
              {new Date(p.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          )}
        </div>

        <Link href={`/properties/${p.slug}`}>
          <h3 className="font-semibold text-[15px] leading-snug text-ink hover:text-brand-600 transition-colors line-clamp-1">
            {p.title}
          </h3>
        </Link>

        <p className="flex items-center gap-1 text-[13px] text-muted mt-1">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="line-clamp-1">{p.area}</span>
        </p>

        <p className="text-[13px] text-body mt-2 line-clamp-2 flex-1">{p.description}</p>

        <div className="flex items-center gap-4 mt-3 text-[13px] text-body">
          {p.bedrooms && <span className="flex items-center gap-1"><BedDouble className="w-4 h-4 text-muted" />{p.bedrooms} Bed</span>}
          {p.bathrooms && <span className="flex items-center gap-1"><Bath className="w-4 h-4 text-muted" />{p.bathrooms} Bath</span>}
          {p.size_sqm && <span className="flex items-center gap-1"><Ruler className="w-4 h-4 text-muted" />{p.size_sqm} m²</span>}
        </div>

        {p.agent && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-line">
            <div className="w-7 h-7 bg-brand-50 rounded-full flex items-center justify-center text-brand-700 text-xs font-semibold">
              {p.agent.name?.[0]?.toUpperCase() || "A"}
            </div>
            <span className="text-[13px] font-medium text-body line-clamp-1 flex-1">{p.agent.name}</span>
            {p.agent.is_verified && (
              <span className="flex items-center gap-1 text-xs font-medium text-brand-600">
                <BadgeCheck className="w-4 h-4" />Verified
              </span>
            )}
          </div>
        )}

        <div className="flex gap-2 mt-4">
          {phone && (
            <a href={`tel:${phone}`} className="btn-primary flex-1 py-2 text-[13px]">
              <Phone className="w-4 h-4" />Call
            </a>
          )}
          {waNumber && (
            <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi, I saw "${p.title}" on OsogboRent. Is it still available?`)}`}
              target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 py-2 text-[13px]">
              <MessageCircle className="w-4 h-4" />WhatsApp
            </a>
          )}
          {!phone && (
            <span className="flex-1 text-center text-[13px] text-faint py-2">No phone listed</span>
          )}
        </div>
      </div>
    </article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-line overflow-hidden">
      <div className="skeleton aspect-[16/10] rounded-none" />
      <div className="p-5 space-y-3">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-2/3" />
        <div className="skeleton h-10 w-full" />
      </div>
    </div>
  );
}
