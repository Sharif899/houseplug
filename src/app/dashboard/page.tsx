"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus, Eye, Star, Edit, Trash2, Building2, Home,
  Clock, ShieldCheck, LayoutDashboard,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getPropertyPlaceholder } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, views: 0, featured: 0 });
  const [pendingVerification, setPendingVerification] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth/login"); return; }
      setUser(user);

      const { data: prof } = await supabase.from("users").select("*").eq("id", user.id).single();
      setProfile(prof);

      // A pending verification request (if the table exists yet) so the
      // banner shows "under review" instead of the button.
      try {
        const { data: pendingReq, error: pendingErr } = await supabase
          .from("verification_requests")
          .select("id")
          .eq("user_id", user.id)
          .eq("status", "pending")
          .limit(1)
          .maybeSingle();
        if (!pendingErr && pendingReq) setPendingVerification(true);
      } catch {
        // Table not created yet — the button still leads to the form.
      }

      const { data: props } = await supabase.from("properties")
        .select("*").eq("agent_id", user.id).order("created_at", { ascending: false });
      setProperties(props || []);
      setStats({
        total: props?.length || 0,
        views: props?.reduce((s, p) => s + (p.views || 0), 0) || 0,
        featured: props?.filter((p) => p.is_featured).length || 0,
      });
      setLoading(false);
    };
    init();
  }, [router, supabase]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    const { error } = await supabase.from("properties").delete().eq("id", id);
    if (error) { alert("Failed to delete listing"); return; }
    setProperties(properties.filter((p) => p.id !== id));
    setStats((s) => ({ ...s, total: s.total - 1 }));
  };

  if (loading) {
    return (
      <div className="container-x py-8">
        <div className="skeleton h-8 w-64 mb-2" />
        <div className="skeleton h-4 w-48 mb-8" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}
        </div>
        <div className="space-y-4">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-20" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Welcome back, {profile?.name?.split(" ")[0] || "Agent"}
          </h1>
          <p className="text-sm text-muted mt-1">Manage your listings and requests</p>
        </div>
        <Link href="/dashboard/new-listing" className="btn-primary">
          <Plus className="w-4 h-4" /> Add new listing
        </Link>
      </div>

      {/* Verification banner */}
      {profile && !profile.is_verified && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-600 flex-shrink-0" />
          {pendingVerification ? (
            <>
              <p className="text-sm text-amber-900 flex-1">
                <strong>Verification requested</strong> — your request is under review. We usually decide within 2 working days.
              </p>
              <Link href="/dashboard/verification" className="btn-outline text-[13px] py-2 shrink-0">View request</Link>
            </>
          ) : (
            <>
              <p className="text-sm text-amber-900 flex-1">
                <strong>Get verified</strong> — verified agents get a badge on their listings and more enquiries.
              </p>
              <Link href="/dashboard/verification" className="btn-outline text-[13px] py-2 shrink-0">Get Verified</Link>
            </>
          )}
        </div>
      )}

      {/* Stats — one neutral style, no rainbow pastels */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { Icon: Building2, label: "Total listings", value: stats.total },
          { Icon: Eye,       label: "Total views",    value: stats.views },
          { Icon: Star,      label: "Featured",       value: stats.featured },
          { Icon: Clock,     label: "Pending verification", value: profile?.is_verified ? 0 : 1 },
        ].map(({ Icon, label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-line shadow-card p-5">
            <span className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center mb-3">
              <Icon className="w-5 h-5 text-brand-700" />
            </span>
            <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">{value}</p>
            <p className="text-[13px] text-muted mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Listings */}
      <div className="bg-white rounded-xl border border-line shadow-card">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <h2 className="font-semibold text-ink flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-muted" /> My listings
          </h2>
          <span className="text-sm text-muted">{properties.length} {properties.length === 1 ? "listing" : "listings"}</span>
        </div>

        {properties.length === 0 ? (
          <div className="text-center py-12 px-5">
            <span className="w-14 h-14 bg-page rounded-full flex items-center justify-center mx-auto mb-4">
              <Home className="w-7 h-7 text-muted" />
            </span>
            <h3 className="font-semibold text-ink">No listings yet</h3>
            <p className="text-sm text-muted mt-1">Add your first property to start getting enquiries.</p>
            <Link href="/dashboard/new-listing" className="btn-primary mt-5 inline-flex">
              <Plus className="w-4 h-4" /> Add your first listing
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {properties.map((p) => (
              <li key={p.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="relative w-full sm:w-24 h-20 rounded-lg overflow-hidden bg-line flex-shrink-0">
                  <Image
                    src={p.images?.[0] || getPropertyPlaceholder(p.type)}
                    alt={p.title}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-ink line-clamp-1">{p.title}</h3>
                    {p.is_featured && <Star className="w-4 h-4 text-gold-400 fill-current flex-shrink-0" />}
                  </div>
                  <p className="text-[13px] text-muted mt-0.5">
                    {p.area} · <span className="font-semibold text-ink tabular-nums">₦{p.price.toLocaleString()}</span>
                    {p.purpose === "rent" && <span className="text-muted">/yr</span>}
                  </p>
                  <p className="text-xs text-faint mt-1 flex items-center gap-3">
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{p.views || 0} views</span>
                    <span className={p.is_available ? "text-brand-600 font-medium" : "text-muted"}>
                      {p.is_available ? "Live" : "Not available"}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/properties/${p.slug}`} aria-label="View listing"
                    className="p-2 rounded-lg border border-line text-body hover:border-muted hover:text-ink transition-colors">
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link href={`/dashboard/edit/${p.id}`} aria-label="Edit listing"
                    className="p-2 rounded-lg border border-line text-body hover:border-muted hover:text-ink transition-colors">
                    <Edit className="w-4 h-4" />
                  </Link>
                  <button onClick={() => handleDelete(p.id)} aria-label="Delete listing"
                    className="p-2 rounded-lg border border-line text-body hover:border-red-200 hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
