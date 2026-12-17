"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Check, Upload, X, AlertTriangle, Trash2,
  Home, Building2, Store, Briefcase, LandPlot,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage, MAX_LISTING_IMAGES } from "@/lib/image-upload";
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

export default function EditListingPage() {
  const router = useRouter();
  const params = useParams();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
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
    is_available: true,
  });

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth/login"); return; }
      setUserId(user.id);

      const { data: prop, error: fetchErr } = await supabase
        .from("properties").select("*").eq("id", params.id).eq("agent_id", user.id).single();
      if (fetchErr || !prop) { setError("Listing not found"); setLoading(false); return; }

      setForm({
        title: prop.title || "",
        description: prop.description || "",
        type: prop.type,
        purpose: prop.purpose,
        price: prop.price?.toString() || "",
        price_period: prop.price_period || "yearly",
        area: prop.area || "",
        address: prop.address || "",
        bedrooms: prop.bedrooms?.toString() || "",
        bathrooms: prop.bathrooms?.toString() || "",
        size_sqm: prop.size_sqm?.toString() || "",
        amenities: prop.amenities || [],
        is_featured: prop.is_featured || false,
        is_available: prop.is_available !== false,
      });
      setUploadedUrls(prop.images || []);
      setLoading(false);
    };
    load();
  }, [params.id, router, supabase]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { error: updateErr } = await supabase.from("properties").update({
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
        is_available: form.is_available,
        updated_at: new Date().toISOString(),
      }).eq("id", params.id).eq("agent_id", userId);
      if (updateErr) throw updateErr;
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this listing? This cannot be undone.")) return;
    const { error: delErr } = await supabase.from("properties").delete().eq("id", params.id).eq("agent_id", userId);
    if (delErr) { setError(delErr.message); return; }
    router.push("/dashboard");
  };

  if (loading) {
    return (
      <div className="container-x py-8 max-w-4xl">
        <div className="skeleton h-8 w-64 mb-8" />
        <div className="bg-white rounded-xl border border-line p-6 space-y-5">
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-1/2" />
        </div>
      </div>
    );
  }

  if (error && !form.title) {
    return (
      <div className="container-x py-8 max-w-4xl text-center">
        <p className="font-semibold text-ink">{error}</p>
        <Link href="/dashboard" className="btn-primary mt-5 inline-flex">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="container-x py-8 max-w-4xl">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink mb-5">
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </Link>

      <h1 className="text-2xl font-bold tracking-tight text-ink">Edit listing</h1>
      <p className="text-sm text-muted mt-1 mb-8">Changes go live as soon as you save.</p>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg px-4 py-3 mb-6 flex gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-line shadow-card p-5 sm:p-6 space-y-6">
        <div>
          <label htmlFor="title" className="label">Title</label>
          <input id="title" type="text" required value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" maxLength={100} />
        </div>

        <div>
          <label htmlFor="description" className="label">Description</label>
          <textarea id="description" required value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="label">Price (₦){form.purpose === "rent" ? " per year" : ""}</label>
            <input id="price" type="number" required min={0} value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="area" className="label">Area</label>
            <select id="area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input">
              <option value="">Select area…</option>
              {OSOGBO_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="address" className="label">Street address</label>
            <input id="address" type="text" required value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="bedrooms" className="label">Bedrooms</label>
            <input id="bedrooms" type="number" min={0} value={form.bedrooms}
              onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="bathrooms" className="label">Bathrooms</label>
            <input id="bathrooms" type="number" min={0} value={form.bathrooms}
              onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="size_sqm" className="label">Size (sqm)</label>
            <input id="size_sqm" type="number" min={0} placeholder="e.g. 600" value={form.size_sqm}
              onChange={(e) => setForm({ ...form, size_sqm: e.target.value })} className="input" />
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
          <span className="label">Photos</span>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-line rounded-xl p-6 text-center cursor-pointer hover:border-muted transition-colors"
          >
            <Upload className="w-7 h-7 text-muted mx-auto mb-2" />
            <p className="text-sm font-medium text-ink">Click to add more photos</p>
            <p className="text-xs text-faint mt-1">JPG or PNG, up to 5MB each.</p>
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden"
              onChange={(e) => handleFiles(e.target.files)} />
          </div>
          {uploading && <p className="text-sm text-muted mt-2">Uploading…</p>}
          {uploadedUrls.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
              {uploadedUrls.map((url) => (
                <div key={url} className="relative aspect-square rounded-lg overflow-hidden bg-line group">
                  <img src={url} alt="Listing photo" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setUploadedUrls(uploadedUrls.filter((u) => u !== url))} aria-label="Remove photo"
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex items-center gap-2.5 bg-page rounded-lg px-4 py-3 cursor-pointer flex-1">
            <input type="checkbox" checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              className="w-4 h-4 accent-brand-700" />
            <span className="text-sm font-semibold text-ink">Featured listing</span>
          </label>
          <label className="flex items-center gap-2.5 bg-page rounded-lg px-4 py-3 cursor-pointer flex-1">
            <input type="checkbox" checked={form.is_available}
              onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
              className="w-4 h-4 accent-brand-700" />
            <span className="text-sm font-semibold text-ink">Available (shown in search)</span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-line">
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? "Saving…" : "Save changes"}
          </button>
          <button type="button" onClick={handleDelete}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-red-200 text-red-600 font-semibold text-sm rounded-lg hover:bg-red-50 transition-colors">
            <Trash2 className="w-4 h-4" /> Delete listing
          </button>
        </div>
      </form>
    </div>
  );
}
