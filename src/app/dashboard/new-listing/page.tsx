"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Check, Upload, X, AlertTriangle,
  Home, Building2, Store, Briefcase, LandPlot, Eye, ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage, MAX_LISTING_IMAGES, MAX_AGENT_ACTIVE_LISTINGS, MAX_AGENT_DAILY_LISTINGS } from "@/lib/image-upload";
import { slugify } from "@/lib/utils";
import { OSOGBO_AREAS, PROPERTY_TYPES } from "@/lib/constants";

const typeIcons = {
  house:     Home,
  apartment: Building2,
  shop:      Store,
  office:    Briefcase,
  land:      LandPlot,
} as const;

const AMENITIES = [
  "Water supply", "Electricity", "Security", "Parking space", "Tiled floor",
  "POP ceiling", "Fenced compound", "Borehole", "Generator", "Kitchen",
  "Wardrobe", "Air conditioning", "Good road access", "Close to market",
];

const STEPS = ["Basic Info", "Location", "Details & Photos", "Review & Publish"];

export default function NewListingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "house",
    purpose: "rent" as "rent" | "sale",
    price: "",
    price_period: "yearly",
    area: "",
    address: "",
    bedrooms: "",
    bathrooms: "",
    size_sqm: "",
    amenities: [] as string[],
    is_featured: false,
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/auth/login");
      else setUserId(data.user.id);
    });
  }, [router, supabase]);

  const validateStep = (s: number): boolean => {
    setError(null);
    if (s === 1) {
      if (!form.title.trim()) { setError("Please add a title"); return false; }
      if (!form.description.trim()) { setError("Please add a description"); return false; }
      if (!form.price || parseFloat(form.price) <= 0) { setError("Please enter a valid price"); return false; }
    }
    if (s === 2) {
      if (!form.area) { setError("Please select an area"); return false; }
      if (!form.address.trim()) { setError("Please add the street address"); return false; }
    }
    return true;
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || !userId) return;
    setUploading(true);
    const newUrls: string[] = [];
    try {
      for (const rawFile of Array.from(files).slice(0, Math.max(0, MAX_LISTING_IMAGES - uploadedUrls.length))) { const file = await compressImage(rawFile).catch(() => rawFile);
        if (!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)) { setError("Only JPG, PNG, WebP or AVIF images are allowed"); continue; }
        if (file.size > 5 * 1024 * 1024) { setError("Images must be under 5MB each"); continue; }
        const fileName = `${userId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
        const { error: upErr } = await supabase.storage.from("property-images").upload(fileName, file);
        if (upErr) throw upErr;
        const { data } = supabase.storage.from("property-images").getPublicUrl(fileName);
        newUrls.push(data.publicUrl);
      }
      setUploadedUrls((prev) => [...prev, ...newUrls]);
    } catch (err: any) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => setUploadedUrls(uploadedUrls.filter((u) => u !== url));

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(2)) return;
    setLoading(true);
    setError(null);
    try {
      const since = new Date(Date.now() - 86400000).toISOString();
      const [{ count: activeCount }, { count: dailyCount }, { data: duplicates }] = await Promise.all([
        supabase.from("properties").select("id", { count: "exact", head: true }).eq("agent_id", userId).eq("is_available", true),
        supabase.from("properties").select("id", { count: "exact", head: true }).eq("agent_id", userId).gte("created_at", since),
        supabase.from("properties").select("id").eq("agent_id", userId).ilike("title", form.title.trim()).ilike("address", form.address.trim()).eq("price", parseFloat(form.price)).limit(1),
      ]);
      if ((activeCount || 0) >= MAX_AGENT_ACTIVE_LISTINGS) throw new Error("Active listing limit reached. Remove old listings first.");
      if ((dailyCount || 0) >= MAX_AGENT_DAILY_LISTINGS) throw new Error("Daily listing limit reached. Please continue tomorrow.");
      if (duplicates?.length) throw new Error("This looks like a duplicate listing. Edit the existing listing instead.");
      const pid = crypto.randomUUID();
      const slug = slugify(`${form.title}-${form.area}-${Date.now()}`);
      const { data, error: insertErr } = await supabase.from("properties").insert({
        id: pid,
        slug,
        agent_id: userId,
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        purpose: form.purpose,
        price: parseFloat(form.price),
        price_period: form.price_period,
        area: form.area,
        location: `${form.area}, Osogbo`,
        address: form.address.trim(),
        bedrooms: form.bedrooms ? parseInt(form.bedrooms) : null,
        bathrooms: form.bathrooms ? parseInt(form.bathrooms) : null,
        size_sqm: form.size_sqm ? parseInt(form.size_sqm) : null,
        amenities: form.amenities,
        images: uploadedUrls,
        is_featured: form.is_featured,
        is_available: true,
        views: 0,
      }).select().single();
      if (insertErr) throw insertErr;
      router.push(`/properties/${data.slug}`);
    } catch (err: any) {
      setError(err.message || "Failed to publish listing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-x py-8 max-w-4xl">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink mb-5">
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </Link>

      <h1 className="text-2xl font-bold tracking-tight text-ink">Add a new listing</h1>
      <p className="text-sm text-muted mt-1 mb-8">Fill in the details — listings go live immediately.</p>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                i + 1 < step ? "bg-brand-700 text-white" : i + 1 === step ? "bg-brand-700 text-white" : "bg-white border border-line text-muted"
              }`}>
                {i + 1 < step ? <Check className="w-4 h-4" /> : i + 1}
              </span>
              <span className={`text-[13px] font-medium hidden sm:block ${i + 1 === step ? "text-ink" : "text-muted"}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-faint flex-shrink-0" />}
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg px-4 py-3 mb-6 flex gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-line shadow-card p-5 sm:p-6">
        {step === 1 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <label htmlFor="title" className="label">Title</label>
              <input id="title" type="text" placeholder="e.g. 3 Bedroom Flat in Dada Estate"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" maxLength={100} />
            </div>

            <div>
              <label htmlFor="description" className="label">Description</label>
              <textarea id="description" placeholder="Describe the property — rooms, condition, what makes it good…"
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4} className="input resize-none" maxLength={1000} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="label">Property type</span>
                <div className="grid grid-cols-5 gap-2">
                  {PROPERTY_TYPES.map((t) => {
                    const Icon = typeIcons[t.value as keyof typeof typeIcons];
                    return (
                      <button key={t.value} type="button"
                        onClick={() => setForm({ ...form, type: t.value })}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border text-xs font-medium transition-colors ${
                          form.type === t.value ? "bg-brand-700 text-white border-brand-700" : "bg-white border-line text-body hover:border-muted"
                        }`}>
                        <Icon className="w-4 h-4" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <span className="label">Rent or sale</span>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setForm({ ...form, purpose: "rent" })}
                    className={`py-3 rounded-lg border text-sm font-semibold transition-colors ${form.purpose === "rent" ? "bg-brand-700 text-white border-brand-700" : "bg-white border-line text-body hover:border-muted"}`}>
                    For Rent
                  </button>
                  <button type="button" onClick={() => setForm({ ...form, purpose: "sale" })}
                    className={`py-3 rounded-lg border text-sm font-semibold transition-colors ${form.purpose === "sale" ? "bg-brand-700 text-white border-brand-700" : "bg-white border-line text-body hover:border-muted"}`}>
                    For Sale
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="price" className="label">Price (₦){form.purpose === "rent" ? " per year" : ""}</label>
              <input id="price" type="number" placeholder="e.g. 800,000"
                value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" min={0} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <label htmlFor="area" className="label">Area</label>
              <select id="area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input">
                <option value="">Select area…</option>
                {OSOGBO_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="address" className="label">Street address</label>
              <input id="address" type="text" placeholder="e.g. 12, Unity Road, Dada Estate"
                value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="bedrooms" className="label">Bedrooms</label>
                <input id="bedrooms" type="number" placeholder="e.g. 3" min={0}
                  value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="input" />
              </div>
              <div>
                <label htmlFor="bathrooms" className="label">Bathrooms</label>
                <input id="bathrooms" type="number" placeholder="e.g. 2" min={0}
                  value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} className="input" />
              </div>
              <div>
                <label htmlFor="size_sqm" className="label">Size (sqm)</label>
                <input id="size_sqm" type="number" placeholder="e.g. 600" min={0}
                  value={form.size_sqm} onChange={(e) => setForm({ ...form, size_sqm: e.target.value })} className="input" />
              </div>
            </div>

            <div>
              <span className="label">Amenities</span>
              <div className="flex flex-wrap gap-2">
                {AMENITIES.map((a) => {
                  const selected = form.amenities.includes(a);
                  return (
                    <button key={a} type="button"
                      onClick={() => setForm({ ...form, amenities: selected ? form.amenities.filter((x) => x !== a) : [...form.amenities, a] })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[13px] font-medium transition-colors ${
                        selected ? "bg-brand-700 text-white border-brand-700" : "bg-white border-line text-body hover:border-muted"
                      }`}>
                      {selected && <Check className="w-3.5 h-3.5" />}{a}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="label">Photos <span className="text-faint font-normal">(max 5MB each)</span></span>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFiles(e.dataTransfer.files); }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                  dragActive ? "border-brand-500 bg-brand-50" : "border-line hover:border-muted"
                }`}
              >
                <Upload className="w-8 h-8 text-muted mx-auto mb-2" />
                <p className="text-sm font-medium text-ink">Click to upload or drag photos here</p>
                <p className="text-xs text-faint mt-1">JPG or PNG, up to 5MB each. Good photos get more enquiries.</p>
                <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden"
                  onChange={(e) => handleFiles(e.target.files)} />
              </div>
              {uploading && <p className="text-sm text-muted mt-2">Uploading…</p>}
              {uploadedUrls.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
                  {uploadedUrls.map((url) => (
                    <div key={url} className="relative aspect-square rounded-lg overflow-hidden bg-line group">
                      <img src={url} alt="Listing photo" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removeImage(url)} aria-label="Remove photo"
                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-semibold text-ink">Review your listing</h2>
            <dl className="divide-y divide-line text-sm">
              {[
                ["Title", form.title],
                ["Type", `${PROPERTY_TYPES.find((t) => t.value === form.type)?.label} — ${form.purpose === "rent" ? "For Rent" : "For Sale"}`],
                ["Price", `₦${parseFloat(form.price || "0").toLocaleString()}${form.purpose === "rent" ? "/year" : ""}`],
                ["Area", `${form.area}, Osogbo`],
                ["Address", form.address],
                ["Bedrooms", form.bedrooms || "—"],
                ["Bathrooms", form.bathrooms || "—"],
                ["Size (sqm)", form.size_sqm ? `${form.size_sqm} m²` : "—"],
                ["Amenities", form.amenities.length ? form.amenities.join(", ") : "None"],
                ["Photos", `${uploadedUrls.length} uploaded`],
                ["Featured", form.is_featured ? "Yes" : "No"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium text-ink text-right">{v}</dd>
                </div>
              ))}
            </dl>
            <label className="flex items-start gap-3 bg-page rounded-lg p-4 cursor-pointer">
              <input type="checkbox" checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="mt-0.5 w-4 h-4 accent-brand-700" />
              <span>
                <span className="block text-sm font-semibold text-ink">Feature this listing</span>
                <span className="block text-[13px] text-muted">Featured listings appear at the top of the homepage. Free for now.</span>
              </span>
            </label>
          </div>
        )}

        {/* Nav */}
        <div className="flex justify-between mt-8 pt-6 border-t border-line">
          {step > 1 ? (
            <button onClick={() => setStep(step - 1)} className="btn-outline">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : <span />}
          {step < 4 ? (
            <button onClick={() => { if (validateStep(step)) setStep(step + 1); }} className="btn-primary">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              <Eye className="w-4 h-4" />
              {loading ? "Publishing…" : "Publish listing"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
