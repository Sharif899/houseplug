import Link from "next/link";
import { Metadata } from "next";
import { MapPin, MessageCircle, ShieldCheck, Search, Home, Building2, Users, LayoutGrid } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { OSOGBO_AREAS, PROPERTY_TYPES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Us | OsogboRent",
  description: "OsogboRent connects house seekers with local agents in Osogbo, Osun State. Browse houses, shops and land — and talk to the agent directly on WhatsApp.",
};

export default async function AboutPage() {
  const supabase = createClient();

  // Real counts from the database — no invented numbers.
  // If a query fails, that card is simply not shown.
  let listingCount: number | null = null;
  let agentCount: number | null = null;
  try {
    const { count } = await supabase.from("properties").select("id", { count: "exact", head: true }).eq("is_available", true);
    listingCount = count;
  } catch {}
  try {
    const { count } = await supabase.from("users").select("id", { count: "exact", head: true }).eq("role", "agent");
    agentCount = count;
  } catch {}

  const stats = [
    ...(listingCount !== null ? [{ Icon: Building2, value: listingCount.toLocaleString(), label: "Properties listed" }] : []),
    ...(agentCount !== null ? [{ Icon: Users, value: agentCount.toLocaleString(), label: "Agents on the platform" }] : []),
    { Icon: MapPin, value: OSOGBO_AREAS.length.toString(), label: "Areas covered" },
    { Icon: LayoutGrid, value: PROPERTY_TYPES.length.toString(), label: "Property types" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-700 text-white">
        <div className="container-x py-12 sm:py-16 text-center">
          <p className="eyebrow !text-white/60 mb-2">About OsogboRent</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Property search, the Osogbo way.</h1>
          <p className="text-white/75 mt-4 max-w-2xl mx-auto text-[15px] leading-relaxed">
            OsogboRent is a simple place to find houses, flats, shops and land in
            Osogbo. Local agents list their properties here, and you talk to them
            directly on WhatsApp — no middleman, no sign-up needed to browse.
          </p>
        </div>
      </section>

      {/* Stats — every number comes from the database or the codebase */}
      <section className="container-x py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ Icon, value, label }) => (
            <div key={label} className="bg-white rounded-xl border border-line shadow-card p-5 text-center">
              <span className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-brand-700" />
              </span>
              <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">{value}</p>
              <p className="text-[13px] text-muted mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="container-x pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div>
            <p className="eyebrow mb-1">What we do</p>
            <h2 className="section-title mb-4">A straight line between you and the agent</h2>
            <p className="text-[15px] text-body leading-relaxed">
              Finding a house in Osogbo usually means driving around, asking
              around, and hoping. We put the listings in one place so you can
              compare properly — then you call or WhatsApp the agent and arrange
              a viewing yourself.
            </p>
            <p className="text-[15px] text-body leading-relaxed mt-3">
              Agents list for free. There is no commission from us, and we do not
              hold your money. You inspect the property, you agree terms with
              the agent, and you pay the agent or landlord directly.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-line shadow-card p-6">
            <h3 className="font-semibold text-ink mb-4">How it works</h3>
            <ol className="space-y-4">
              {[
                { Icon: Search, title: "Search", text: "Filter by area, type and budget." },
                { Icon: MessageCircle, title: "Chat on WhatsApp", text: "Message the agent directly from the listing." },
                { Icon: Home, title: "View and decide", text: "Inspect the property before you pay anything." },
              ].map(({ Icon, title, text }, i) => (
                <li key={title} className="flex gap-3">
                  <span className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-brand-700" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink text-sm">{i + 1}. {title}</p>
                    <p className="text-[13px] text-body mt-0.5">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Safety */}
      <section className="bg-white border-y border-line">
        <div className="container-x py-12">
          <div className="flex gap-4 max-w-3xl">
            <span className="w-11 h-11 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-brand-700" />
            </span>
            <div>
              <h2 className="section-title mb-2">Stay safe</h2>
              <p className="text-[15px] text-body leading-relaxed">
                Always inspect a property in person before you pay. Never pay in
                advance to someone you have not met, and be careful with anyone
                asking for a "booking fee" before a viewing. Verified agents carry
                a badge on their listings — but a badge is not a guarantee. If
                something feels off, walk away.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-12 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-ink">Looking for a place in Osogbo?</h2>
        <p className="text-muted text-sm mt-2">Browse the listings, or post a request and let agents come to you.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <Link href="/properties" className="btn-primary">Browse listings</Link>
          <Link href="/requests" className="btn-outline">Post a request</Link>
        </div>
      </section>
    </div>
  );
}
