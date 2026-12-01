import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MapPin, BedDouble, Bath, Ruler, Phone, MessageCircle, Star, Calendar,
  Home, Building2, Store, Briefcase, LandPlot, BadgeCheck, TriangleAlert, Eye,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { AdBanner, AdInArticle } from "@/components/ads/GoogleAdsense";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient();
  const { data: p } = await supabase.from("properties").select("*").eq("slug", params.slug).single();
  if (!p) return { title: "Property not found | OsogboRent" };
  const desc = `${p.title} — ${p.type} in ${p.area}, Osogbo. ₦${p.price.toLocaleString()}${p.purpose === "rent" ? " per year" : ""}.`;
  return { title: `${p.title} | OsogboRent`, description: desc, openGraph: { title: p.title, description: desc } };
}

const typeIcon = {
  house:     { Icon: Home,      label: "House" },
  apartment: { Icon: Building2, label: "Apartment" },
  shop:      { Icon: Store,     label: "Shop" },
  office:    { Icon: Briefcase, label: "Office" },
  land:      { Icon: LandPlot,  label: "Land" },
} as const;

export default async function PropertyDetailPage({ params }: Props) {
  const supabase = createClient();
  const { data: property } = await supabase
    .from("properties")
    .select(`*, agent:users!agent_id(id,name,phone,whatsapp,is_verified,bio)`)
    .eq("slug", params.slug)
    .single();

  if (!property) notFound();

  // Count the view once per visit (the metadata fetch above does not).
  await supabase.rpc("increment_property_views", { property_id: property.id });

  const type = typeIcon[property.type as keyof typeof typeIcon] ?? typeIcon.house;
  const phone = property.agent?.whatsapp || property.agent?.phone;
  const waNumber = phone ? (phone.startsWith("234") ? phone : phone.replace(/^0/, "234")) : null;

  const { data: similar } = await supabase
    .from("properties")
    .select(`*, agent:users!agent_id(id,name,phone,whatsapp,is_verified)`)
    .eq("is_available", true)
    .eq("type", property.type)
    .neq("id", property.id)
    .limit(3);

  return (
    <div className="container-x py-8">
      <nav className="flex items-center gap-1.5 text-sm text-muted mb-5" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span aria-hidden>/</span>
        <Link href="/properties" className="hover:text-ink">Listings</Link>
        <span aria-hidden>/</span>
        <span className="text-ink font-medium line-clamp-1">{property.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Shared gallery with lightbox — the old page had its own
              inline gallery while this component sat unused. */}
          <PropertyGallery
            images={property.images}
            title={property.title}
            propertyType={property.type}
          />

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="badge-type">
                <type.Icon className="w-3.5 h-3.5 text-brand-600" />
                {type.label}
              </span>
              <span className={property.purpose === "rent" ? "badge-rent" : "badge-sale"}>
                {property.purpose === "rent" ? "For Rent" : "For Sale"}
              </span>
              {property.is_featured && (
                <span className="badge-featured"><Star className="w-3 h-3 fill-current" />Featured</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight">{property.title}</h1>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{property.area}</span>
              {property.created_at && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(property.created_at).toLocaleDateString("en-NG", { month: "long", day: "numeric", year: "numeric" })}
                </span>
              )}
              <span className="flex items-center gap-1"><Eye className="w-4 h-4" />{property.views || 0} views</span>
            </div>

            <div className="flex items-end gap-2 mt-5">
              <p className="text-3xl font-bold tracking-tight text-ink tabular-nums">
                ₦{property.price.toLocaleString()}
                {property.purpose === "rent" && <span className="text-base font-medium text-muted">/year</span>}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6">
              {property.bedrooms && (
                <div className="bg-white border border-line rounded-xl p-4 text-center">
                  <BedDouble className="w-5 h-5 text-brand-700 mx-auto mb-1.5" />
                  <p className="font-semibold text-ink">{property.bedrooms}</p>
                  <p className="text-xs text-muted">Bedrooms</p>
                </div>
              )}
              {property.bathrooms && (
                <div className="bg-white border border-line rounded-xl p-4 text-center">
                  <Bath className="w-5 h-5 text-brand-700 mx-auto mb-1.5" />
                  <p className="font-semibold text-ink">{property.bathrooms}</p>
                  <p className="text-xs text-muted">Bathrooms</p>
                </div>
              )}
              {property.size_sqm && (
                <div className="bg-white border border-line rounded-xl p-4 text-center">
                  <Ruler className="w-5 h-5 text-brand-700 mx-auto mb-1.5" />
                  <p className="font-semibold text-ink">{property.size_sqm} m²</p>
                  <p className="text-xs text-muted">Size</p>
                </div>
              )}
            </div>

            {property.description && (
              <div className="mt-8">
                <h2 className="text-lg font-bold tracking-tight text-ink mb-3">About this property</h2>
                <p className="text-[15px] leading-relaxed text-body whitespace-pre-line">{property.description}</p>
              </div>
            )}

            {property.amenities && property.amenities.length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-bold tracking-tight text-ink mb-3">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a: string) => (
                    <span key={a} className="inline-flex items-center px-3 py-1.5 bg-brand-50 text-brand-700 text-[13px] font-medium rounded-full">{a}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex gap-3 bg-amber-50 border border-amber-100 rounded-xl p-4">
              <TriangleAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-[13px] leading-relaxed text-amber-900">
                <strong>Stay safe:</strong> always inspect a property in person before you pay.
                Never pay in advance to someone you have not met, and be careful with
                anyone asking for a "booking fee" before a viewing.
              </p>
            </div>
          </div>
        </div>

        {/* Agent contact card */}
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-line shadow-card p-5 sticky top-24">
            {property.agent && (
              <>
                <div className="flex items-center gap-3 pb-4 border-b border-line">
                  <div className="w-12 h-12 bg-brand-50 rounded-full flex items-center justify-center text-brand-700 text-lg font-semibold">
                    {property.agent.name?.[0]?.toUpperCase() || "A"}
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{property.agent.name}</p>
                    {property.agent.is_verified ? (
                      <p className="flex items-center gap-1 text-xs font-medium text-brand-600">
                        <BadgeCheck className="w-4 h-4" />Verified agent
                      </p>
                    ) : (
                      <p className="text-xs text-muted">Agent on OsogboRent</p>
                    )}
                  </div>
                </div>
                <div className="mt-4 space-y-2.5">
                  {phone && (
                    <a href={`tel:${phone}`} className="btn-primary w-full">
                      <Phone className="w-4 h-4" /> Call agent
                    </a>
                  )}
                  {waNumber && (
                    <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi ${property.agent.name}, I saw "${property.title}" on OsogboRent. Is it still available?`)}`}
                      target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full">
                      <MessageCircle className="w-4 h-4" /> WhatsApp agent
                    </a>
                  )}
                  {!phone && (
                    <p className="text-sm text-muted text-center py-2">This agent has no phone number listed.</p>
                  )}
                </div>
              </>
            )}

            <div className="mt-6 pt-5 border-t border-line">
              <h3 className="font-semibold text-ink text-sm mb-3">Property details</h3>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Type</dt><dd className="font-medium text-ink">{type.label}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Purpose</dt><dd className="font-medium text-ink capitalize">{property.purpose}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Area</dt><dd className="font-medium text-ink">{property.area}</dd></div>
                {property.bedrooms && <div className="flex justify-between"><dt className="text-muted">Bedrooms</dt><dd className="font-medium text-ink">{property.bedrooms}</dd></div>}
                {property.bathrooms && <div className="flex justify-between"><dt className="text-muted">Bathrooms</dt><dd className="font-medium text-ink">{property.bathrooms}</dd></div>}
                {property.size_sqm && <div className="flex justify-between"><dt className="text-muted">Size</dt><dd className="font-medium text-ink">{property.size_sqm} m²</dd></div>}
              </dl>
            </div>
          </div>
        </aside>
      </div>

      <AdInArticle />

      {similar && similar.length > 0 && (
        <div className="mt-12">
          <h2 className="section-title mb-6">Similar {type.label.toLowerCase()}s in Osogbo</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {similar.map((p: any) => <PropertyCard key={p.id} property={p} />)}
          </div>
        </div>
      )}
      <AdBanner />
    </div>
  );
}
