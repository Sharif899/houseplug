import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { MapPin, Search, Home, Building2, Store, Briefcase, LandPlot, ArrowRight, Star, MessageCircle, Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getPropertyPlaceholder } from "@/lib/utils";
import { PropertyCard } from "@/components/property/PropertyCard";
import { AdBanner } from "@/components/ads/GoogleAdsense";
import { PROPERTY_TYPES, OSOGBO_AREAS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "OsogboRent — Houses & Shops for Rent and Sale in Osogbo",
  description: "Houses, flats, shops and land for rent and sale in Osogbo, Osun State. Listed by local agents — talk to the agent directly on WhatsApp.",
  openGraph: { title: "OsogboRent — Houses & Shops for Rent and Sale in Osogbo", description: "Browse houses, flats, shops and land for rent and sale in Osogbo, Osun State." },
};

const categoryIcons: Record<string, { Icon: any; blurb: string }> = {
  house:     { Icon: Home,      blurb: "Houses, bungalows and flats" },
  apartment: { Icon: Building2, blurb: "Flats and serviced apartments" },
  shop:      { Icon: Store,     blurb: "Shops, stalls and lock-up shops" },
  office:    { Icon: Briefcase, blurb: "Offices and workspaces" },
  land:      { Icon: LandPlot,  blurb: "Plots and land for development" },
};

export default async function HomePage() {
  const supabase = createClient();

  const [featuredRes, recentRes] = await Promise.all([
    supabase.from("properties").select(`*, agent:users!agent_id(id,name,phone,whatsapp,is_verified)`)
      .eq("is_available", true).eq("is_featured", true).order("created_at", { ascending: false }).limit(6),
    supabase.from("properties").select(`*, agent:users!agent_id(id,name,phone,whatsapp,is_verified)`)
      .eq("is_available", true).order("created_at", { ascending: false }).limit(8),
  ]);

  const featured = featuredRes.data || [];
  const recent = recentRes.data || [];

  return (
    <div>
      {/* ── Hero ── deep green panel left, the real Osogbo road photo
             right. The photo is /osogbo.jpeg — a real photo of a busy
             Osogbo road, not a stock photo — and it stays. No clip-path,
             no gradient, no overlap hack: the search form lives inside
             the green panel as a contained white card. On mobile the
             text stacks first, then the photo. ── */}
      <section className="bg-brand-700 text-white">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2">
          <div className="px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:pt-16 sm:pb-12">
            <p className="eyebrow !text-white/60 mb-3">Houses, shops and land · Osogbo, Osun State</p>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.1]">
              Find a house or shop in Osogbo.
            </h1>
            <p className="mt-4 text-white/75 text-base sm:text-lg leading-relaxed max-w-xl">
              Houses, flats, shops and land for rent and sale, listed by agents
              across Osogbo. Talk to the agent directly on WhatsApp.
            </p>

            {/* Search — labels name what each field actually is.
                The old form called the purpose select "Price Range" and
                showed "Ogo-Oluwa" as the empty area option. */}
            <form action="/properties" method="get" className="mt-8 bg-white rounded-xl shadow-search p-4 sm:p-5 text-ink">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="hero-area" className="label">Area</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select id="hero-area" name="area" defaultValue="" className="input pl-10 appearance-none">
                      <option value="">All areas</option>
                      {OSOGBO_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="hero-type" className="label">Property type</label>
                  <select id="hero-type" name="type" defaultValue="all" className="input appearance-none">
                    <option value="all">Any type</option>
                    {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="hero-purpose" className="label">Rent or sale</label>
                  <select id="hero-purpose" name="purpose" defaultValue="all" className="input appearance-none">
                    <option value="all">Rent &amp; Sale</option>
                    <option value="rent">For Rent</option>
                    <option value="sale">For Sale</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button type="submit" className="btn-primary w-full">
                    <Search className="w-4 h-4" /> Search
                  </button>
                </div>
              </div>
            </form>
          </div>
          <div className="relative min-h-[240px] sm:min-h-[320px] lg:min-h-[460px]">
            <Image
              src="/osogbo.jpeg"
              alt="A busy road in Osogbo"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* ── Categories — icons, no invented listing counts ── */}
      <section className="container-x py-10 sm:py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="eyebrow mb-1">Browse by type</p>
            <h2 className="section-title">What are you looking for?</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {PROPERTY_TYPES.map((t) => {
            const { Icon, blurb } = categoryIcons[t.value] ?? categoryIcons.house;
            return (
              <Link key={t.value} href={`/properties?type=${t.value}`}
                className="group bg-white rounded-xl border border-line p-5 shadow-card hover:shadow-card-hover transition-shadow">
                <span className="w-11 h-11 bg-brand-50 rounded-lg flex items-center justify-center mb-3 group-hover:bg-brand-100 transition-colors">
                  <Icon className="w-5 h-5 text-brand-700" />
                </span>
                <span className="block font-semibold text-ink text-[15px]">{t.label}</span>
                <span className="block text-[13px] text-muted mt-0.5">{blurb}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Featured ── */}
      <section className="container-x pb-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="eyebrow mb-1">Hand-picked</p>
            <h2 className="section-title flex items-center gap-2">
              <Star className="w-5 h-5 text-gold-400 fill-current" /> Featured listings
            </h2>
          </div>
          <Link href="/properties" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-600">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {featured.length === 0 ? (
          <div className="bg-white rounded-xl border border-line p-10 text-center">
            <p className="font-semibold text-ink">No featured listings right now</p>
            <p className="text-sm text-muted mt-1">Browse the latest listings below — new properties are added regularly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((p: any) => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </section>

      <AdBanner className="container-x" />

      {/* ── Recent ── */}
      <section className="container-x pb-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="eyebrow mb-1">Newest first</p>
            <h2 className="section-title">Latest listings</h2>
          </div>
          <Link href="/properties" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-600">
            View all listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="bg-white rounded-xl border border-line p-10 text-center">
            <p className="font-semibold text-ink">No listings yet</p>
            <p className="text-sm text-muted mt-1">Check back soon — or post a request and let agents come to you.</p>
            <Link href="/requests" className="btn-primary mt-5 inline-flex">Post a request</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recent.map((p: any) => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </section>

      {/* ── How it works ── */}
      <section className="bg-white border-y border-line">
        <div className="container-x py-12 sm:py-14">
          <p className="eyebrow mb-1">How it works</p>
          <h2 className="section-title mb-8">Three steps, no wahala</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { Icon: Search,       step: "1", title: "Find a property", text: "Search by area, type and budget. Every listing shows real photos, the price and the agent behind it." },
              { Icon: MessageCircle, step: "2", title: "Chat on WhatsApp", text: "Message the agent directly — no middleman, no sign-up needed to ask a question." },
              { Icon: Eye,          step: "3", title: "View and decide",   text: "Inspect the property yourself before you pay anything. If something feels off, walk away." },
            ].map(({ Icon, step, title, text }) => (
              <div key={step} className="flex gap-4">
                <span className="w-11 h-11 flex-shrink-0 bg-brand-50 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-brand-700" />
                </span>
                <div>
                  <h3 className="font-semibold text-ink text-[15px]">{title}</h3>
                  <p className="text-sm text-body mt-1 leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA strip ── */}
      <section className="container-x py-12">
        <div className="bg-brand-700 rounded-2xl px-6 py-10 sm:px-10 sm:py-12 text-center text-white">
          <p className="eyebrow !text-white/60 mb-2">Can't find what you need?</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Post a request — agents in Osogbo will come to you.</h2>
          <p className="text-white/75 mt-3 max-w-xl mx-auto text-[15px] leading-relaxed">
            Tell us the type, area and budget. Agents with a matching property
            reach out to you on WhatsApp. It is free.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">
            <Link href="/requests" className="btn-on-dark">Post a property request</Link>
            <Link href="/properties" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-white/30 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors">
              Browse all listings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
