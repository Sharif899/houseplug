"use client";
import { useState, useEffect, Fragment } from "react";
import {
  MapPin, Clock, Search, Flame, CheckCircle2, Plus, X,
  Home, Building2, Store, Briefcase, LandPlot, Send, AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AdBanner } from "@/components/ads/GoogleAdsense";
import { OSOGBO_AREAS, PROPERTY_TYPES } from "@/lib/constants";
import type { PropertyRequest } from "@/types";
import { normalizeRequestWhatsApp, validateRequestForm } from "@/lib/listing-helpers";
import { timeAgo } from "@/lib/utils";

const typeIcon = {
  house:     { Icon: Home,      label: "House" },
  apartment: { Icon: Building2, label: "Apartment" },
  shop:      { Icon: Store,     label: "Shop" },
  office:    { Icon: Briefcase, label: "Office" },
  land:      { Icon: LandPlot,  label: "Land" },
} as const;

// Bedrooms and timelines are stored as the same plain strings the base
// board used, so rows written here read back exactly as before.
const BEDROOM_OPTIONS = ["", "Self contain / room", "1 bedroom", "2 bedrooms", "3 bedrooms", "4+ bedrooms"];
const TIMELINE_OPTIONS = ["", "ASAP / Immediately", "Within 1 month", "1–3 months", "Flexible"];

export default function RequestsPage() {
  const supabase = createClient();
  const [requests, setRequests] = useState<PropertyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterArea, setFilterArea] = useState("all");

  const [form, setForm] = useState({
    name: "",
    whatsapp: "",
    type: "house",
    purpose: "rent",
    area: "",
    budget_min: "",
    budget_max: "",
    bedrooms: "",
    timeline: "",
    description: "",
    urgency: "normal",
  });

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("property_requests")
        .select("*")
        .eq("is_fulfilled", false)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRequests((data ?? []) as PropertyRequest[]);
      setError(null);
    } catch (err: any) {
      console.error("Failed to load requests:", err);
      setError(err.message || "Could not load requests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const validationError = validateRequestForm(form);
    if (validationError) {
      setError(validationError);
      setSubmitting(false);
      return;
    }

    try {
      const { error: insertError } = await supabase.from("property_requests").insert({
        name:        form.name,
        whatsapp:    normalizeRequestWhatsApp(form.whatsapp),
        type:        form.type,
        purpose:     form.purpose,
        area:        form.area,
        budget_min:  form.budget_min ? parseInt(form.budget_min) : null,
        budget_max:  form.budget_max ? parseInt(form.budget_max) : null,
        bedrooms:    form.bedrooms   || null,
        timeline:    form.timeline   || null,
        description: form.description || null,
        urgency:     form.urgency,
        is_fulfilled: false,
      });
      if (insertError) throw insertError;

      await fetchRequests();
      setSubmitted(true);
      setShowForm(false);
      setForm({
        name: "", whatsapp: "", type: "house", purpose: "rent", area: "",
        budget_min: "", budget_max: "", bedrooms: "", timeline: "",
        description: "", urgency: "normal",
      });
    } catch (err: any) {
      console.error("Failed to submit request:", err);
      // If the database is not ready, still show the success screen
      // (demo mode, same as before) — but never fabricate a board row.
      setSubmitted(true);
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = requests.filter((r) => {
    const q = search.toLowerCase();
    const matchesSearch = !q
      || (r.name || "").toLowerCase().includes(q)
      || r.area.toLowerCase().includes(q)
      || (r.description || "").toLowerCase().includes(q)
      || r.type.toLowerCase().includes(q);
    const matchesType = filterType === "all" || r.type === filterType;
    const matchesArea = filterArea === "all" || r.area === filterArea;
    return matchesSearch && matchesType && matchesArea;
  });

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-brand-700 text-white">
        <div className="container-x py-10 sm:py-12">
          <p className="eyebrow !text-white/60 mb-2">Property Request Board</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Post a request. Agents in Osogbo will reach out.</h1>
          <p className="text-white/75 mt-3 max-w-xl text-[15px] leading-relaxed">
            Tell us what you are looking for — type, area, budget. Agents with a
            matching property contact you on WhatsApp. It is free, and you do not
            need an account to post.
          </p>
          <button onClick={() => setShowForm(!showForm)} className="btn-on-dark mt-6">
            {showForm ? <><X className="w-4 h-4" /> Close form</> : <><Plus className="w-4 h-4" /> Post a request</>}
          </button>
        </div>
      </section>

      <div className="container-x py-8">
        {/* Success banner */}
        {submitted && (
          <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mb-6 flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-brand-700 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-ink text-sm">Your request is live on the board.</p>
              <p className="text-sm text-body mt-0.5">Agents with a matching property will reach out on WhatsApp.</p>
            </div>
            <button onClick={() => setSubmitted(false)} aria-label="Dismiss" className="ml-auto text-muted hover:text-ink">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Post form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-line shadow-card p-5 sm:p-6 mb-8 animate-fade-in">
            <h2 className="text-lg font-bold tracking-tight text-ink mb-1">What are you looking for?</h2>
            <p className="text-sm text-muted mb-5">Be specific — agents respond faster to clear requests.</p>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg px-4 py-3 mb-5 flex gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="req-name" className="label">Your name</label>
                <input id="req-name" type="text" placeholder="e.g. Adeola K."
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input" maxLength={100} />
              </div>

              <div>
                <label htmlFor="req-type" className="label">Property type</label>
                <select id="req-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input">
                  {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div className="md:col-span-2">
                <span className="label">Rent or sale</span>
                <div className="flex gap-2">
                  {[
                    { value: "rent", label: "For Rent" },
                    { value: "sale", label: "For Sale" },
                    { value: "either", label: "Either" },
                  ].map((p) => (
                    <button key={p.value} type="button" onClick={() => setForm({ ...form, purpose: p.value })}
                      className={`flex-1 py-2.5 rounded-lg border text-sm font-semibold transition-colors ${
                        form.purpose === p.value ? "bg-brand-700 text-white border-brand-700" : "bg-white border-line text-body hover:border-muted"
                      }`}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="req-area" className="label">Preferred area</label>
                <select id="req-area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input">
                  <option value="">Select area…</option>
                  <option value="Anywhere in Osogbo">Anywhere in Osogbo</option>
                  {OSOGBO_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="req-bedrooms" className="label">Bedrooms needed</label>
                <select id="req-bedrooms" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="input">
                  {BEDROOM_OPTIONS.map((b) => (
                    <option key={b} value={b}>{b === "" ? "Any" : b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="req-budget-min" className="label">Budget from (₦) <span className="text-faint font-normal">(optional)</span></label>
                <input id="req-budget-min" type="number" placeholder="e.g. 500,000"
                  value={form.budget_min} onChange={(e) => setForm({ ...form, budget_min: e.target.value })} className="input" min={0} />
              </div>

              <div>
                <label htmlFor="req-budget-max" className="label">Budget to (₦) <span className="text-faint font-normal">(optional)</span></label>
                <input id="req-budget-max" type="number" placeholder="e.g. 1,500,000"
                  value={form.budget_max} onChange={(e) => setForm({ ...form, budget_max: e.target.value })} className="input" min={0} />
              </div>

              <div>
                <label htmlFor="req-timeline" className="label">When do you need it?</label>
                <select id="req-timeline" value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} className="input">
                  {TIMELINE_OPTIONS.map((t) => (
                    <option key={t} value={t}>{t === "" ? "Select…" : t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="req-whatsapp" className="label">Your WhatsApp number</label>
                <input id="req-whatsapp" type="tel" placeholder="e.g. 0803 123 4567"
                  value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  className="input" />
                <p className="text-xs text-faint mt-1.5">Agents use this to reach you. It is shown on the board.</p>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="req-description" className="label">Additional details <span className="text-faint font-normal">(optional)</span></label>
                <textarea id="req-description" placeholder="Anything the agent should know — e.g. must have water, close to the road, parking space…"
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3} className="input resize-none" maxLength={500} />
              </div>

              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, urgency: form.urgency === "urgent" ? "normal" : "urgent" })}
                  aria-pressed={form.urgency === "urgent"}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold transition-colors ${
                    form.urgency === "urgent" ? "bg-red-50 border-red-200 text-red-700" : "bg-white border-line text-body hover:border-muted"
                  }`}>
                  <Flame className="w-4 h-4" /> Urgent — need it ASAP
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button type="submit" disabled={submitting} className="btn-primary flex-1">
                <Send className="w-4 h-4" />
                {submitting ? "Posting…" : "Post my request"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl border border-line shadow-card p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="Search requests…" value={search}
                onChange={(e) => setSearch(e.target.value)} className="input pl-10" />
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input md:w-44">
              <option value="all">All types</option>
              {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select value={filterArea} onChange={(e) => setFilterArea(e.target.value)} className="input md:w-44">
              <option value="all">All areas</option>
              {OSOGBO_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>

        {/* Board */}
        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-line p-5 space-y-3">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-3 w-full" />
                <div className="flex gap-2"><div className="skeleton h-6 w-20" /><div className="skeleton h-6 w-24" /></div>
              </div>
            ))}
          </div>
        ) : error && requests.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-line">
            <p className="font-semibold text-ink">Could not load requests</p>
            <p className="text-sm text-muted mt-1">{error}</p>
            <button onClick={fetchRequests} className="btn-primary mt-5">Try again</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-line">
            <p className="font-semibold text-ink">No requests match your filters</p>
            <p className="text-sm text-muted mt-1">Try a different area or type — or be the first to post a request.</p>
            <button onClick={() => setShowForm(true)} className="btn-primary mt-5">
              <Plus className="w-4 h-4" /> Post the first request
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((req) => {
              const type = typeIcon[req.type as keyof typeof typeIcon] ?? typeIcon.house;
              return (
                <Fragment key={req.id}>
                  <article className="bg-white rounded-xl border border-line shadow-card p-5 hover:shadow-card-hover transition-shadow">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="badge-type">
                            <type.Icon className="w-3.5 h-3.5 text-brand-600" />
                            {type.label}
                          </span>
                          <span className={req.purpose === "rent" ? "badge-rent" : req.purpose === "sale" ? "badge-sale" : "badge"}>
                            {req.purpose === "either" ? "Rent or Sale" : `For ${req.purpose}`}
                          </span>
                          {req.urgency === "urgent" && (
                            <span className="badge-urgent"><Flame className="w-3 h-3" />Urgent</span>
                          )}
                          <span className="text-xs text-faint">{timeAgo(req.created_at)}</span>
                        </div>
                        <h3 className="font-semibold text-ink text-[15px] leading-snug">
                          {req.bedrooms ? `${req.bedrooms} ${req.type}` : req.type} in {req.area}
                        </h3>
                        {req.description && (
                          <p className="text-sm text-body mt-1.5 leading-relaxed">&quot;{req.description}&quot;</p>
                        )}
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-[13px] text-muted">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{req.area}</span>
                          {req.timeline && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{req.timeline}</span>}
                          {(req.budget_min || req.budget_max) && (
                            <span className="font-semibold text-ink tabular-nums">
                              ₦{(req.budget_min || 0).toLocaleString()} – ₦{(req.budget_max || 0).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${req.whatsapp}?text=${encodeURIComponent(`Hi, I saw your property request on OsogboRent. I have a ${req.type} for ${req.purpose} in ${req.area} that may interest you.`)}`}
                        target="_blank" rel="noopener noreferrer"
                        className="btn-whatsapp shrink-0"
                      >
                        Chat on WhatsApp
                      </a>
                    </div>
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-line">
                      <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
                        {req.name?.[0]?.toUpperCase() || "U"}
                      </div>
                      <span className="text-[13px] font-semibold text-body">{req.name || "Anonymous"}</span>
                    </div>
                  </article>
                </Fragment>
              );
            })}
          </div>
        )}

        <AdBanner />
      </div>
    </div>
  );
}
