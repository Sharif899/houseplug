"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck, Clock, CheckCircle2, AlertTriangle, BadgeCheck, Send,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  VERIFICATION_ID_TYPES,
  validateVerificationForm,
  submitVerificationRequest,
  type VerificationFormInput,
} from "@/lib/listing-helpers";

type LatestRequest = {
  id: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
} | null;

/* How verification is earned. These are the checks an admin can
   actually make from the request and the account — nothing here is
   aspirational. Approval adds the Verified badge to the agent's
   listings; a rejected agent can fix the problem and reapply. */
const CRITERIA = [
  {
    title: "A valid government ID",
    text: "National ID, driver's licence, voter's card, international passport, or CAC registration for a business. The name on the ID must match your account name.",
  },
  {
    title: "A reachable phone and WhatsApp number",
    text: "We may call to confirm you are who you say you are. The number must be one you answer.",
  },
  {
    title: "A real presence on OsogboRent",
    text: "At least one live listing, or a registered business with an address in Osogbo.",
  },
  {
    title: "Admin review",
    text: "Requests are reviewed by an admin, usually within 2 working days. If your request is rejected, the reason is given and you can reapply.",
  },
];

export default function VerificationPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [latest, setLatest] = useState<LatestRequest>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<VerificationFormInput>({
    full_name: "",
    business_name: "",
    phone: "",
    id_type: "",
    id_number: "",
    business_address: "",
    notes: "",
  });

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth/login"); return; }
      setUser(user);

      const { data: prof } = await supabase.from("users").select("*").eq("id", user.id).single();
      setProfile(prof);
      if (prof) {
        setForm((f) => ({
          ...f,
          full_name: prof.name || "",
          phone: prof.whatsapp || prof.phone || "",
        }));
      }

      const { data: req } = await supabase
        .from("verification_requests")
        .select("id, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (req) setLatest(req as LatestRequest);
      setLoading(false);
    };
    init();
  }, [router, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await submitVerificationRequest(supabase, user.id, form);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSubmitted(true);
    setLatest({ id: "new", status: "pending", created_at: new Date().toISOString() });
  };

  if (loading) {
    return (
      <div className="container-x py-8">
        <div className="skeleton h-8 w-64 mb-2" />
        <div className="skeleton h-4 w-96 mb-8" />
        <div className="skeleton h-64" />
      </div>
    );
  }

  const isVerified = !!profile?.is_verified;
  const isPending = latest?.status === "pending";
  const showForm = !isVerified && !isPending;

  return (
    <div className="container-x py-8 max-w-3xl">
      <Link href="/dashboard" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
        ← Back to dashboard
      </Link>
      <h1 className="text-2xl font-bold tracking-tight text-ink mt-4">Get verified</h1>
      <p className="text-sm text-muted mt-1">
        Verified agents get a badge on their listings and more enquiries.
        Submit your details below and an admin will review them.
      </p>

      {/* Current status */}
      {isVerified && (
        <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mt-6 flex gap-3">
          <BadgeCheck className="w-5 h-5 text-brand-700 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-ink text-sm">You are verified.</p>
            <p className="text-sm text-body mt-0.5">Your listings show the Verified badge.</p>
          </div>
        </div>
      )}

      {isPending && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mt-6 flex gap-3">
          <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-ink text-sm">Your verification request is under review.</p>
            <p className="text-sm text-body mt-0.5">
              Submitted {new Date(latest.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.
              We usually decide within 2 working days.
            </p>
          </div>
        </div>
      )}

      {submitted && isPending && (
        <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mt-6 flex gap-3">
          <CheckCircle2 className="w-5 h-5 text-brand-700 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-ink text-sm">Request submitted.</p>
            <p className="text-sm text-body mt-0.5">An admin will review your details and you will see the result here.</p>
          </div>
        </div>
      )}

      {/* Criteria */}
      <div className="bg-white rounded-xl border border-line shadow-card p-5 sm:p-6 mt-6">
        <h2 className="font-semibold text-ink flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-700" /> How verification works
        </h2>
        <ul className="mt-4 space-y-4">
          {CRITERIA.map((c) => (
            <li key={c.title} className="flex gap-3">
              <CheckCircle2 className="w-4 h-4 text-brand-700 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-ink text-sm">{c.title}</p>
                <p className="text-sm text-body mt-0.5 leading-relaxed">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Request form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-line shadow-card p-5 sm:p-6 mt-6">
          <h2 className="font-semibold text-ink">Submit your details</h2>
          <p className="text-sm text-muted mt-1 mb-5">
            Only an admin sees these details. They are used to verify you and nothing else.
          </p>

          {latest?.status === "rejected" && (
            <div className="bg-amber-50 border border-amber-100 text-amber-900 text-sm rounded-lg px-4 py-3 mb-5">
              Your last request was rejected. Check the details below and submit again.
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg px-4 py-3 mb-5 flex gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ver-name" className="label">Full name</label>
              <input id="ver-name" type="text" placeholder="Name on your ID"
                value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="input" maxLength={100} />
            </div>

            <div>
              <label htmlFor="ver-business" className="label">Business name <span className="text-faint font-normal">(optional)</span></label>
              <input id="ver-business" type="text" placeholder="e.g. Adeola Properties"
                value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                className="input" maxLength={100} />
            </div>

            <div>
              <label htmlFor="ver-phone" className="label">Phone / WhatsApp</label>
              <input id="ver-phone" type="tel" placeholder="e.g. 0803 123 4567"
                value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input" />
            </div>

            <div>
              <label htmlFor="ver-id-type" className="label">ID type</label>
              <select id="ver-id-type" value={form.id_type}
                onChange={(e) => setForm({ ...form, id_type: e.target.value as VerificationFormInput["id_type"] })}
                className="input">
                <option value="">Select ID type…</option>
                {VERIFICATION_ID_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ver-id-number" className="label">ID number</label>
              <input id="ver-id-number" type="text" placeholder="Number on the ID document"
                value={form.id_number} onChange={(e) => setForm({ ...form, id_number: e.target.value })}
                className="input" maxLength={50} />
            </div>

            <div>
              <label htmlFor="ver-address" className="label">Business address <span className="text-faint font-normal">(optional)</span></label>
              <input id="ver-address" type="text" placeholder="e.g. 12 Dada Estate, Osogbo"
                value={form.business_address} onChange={(e) => setForm({ ...form, business_address: e.target.value })}
                className="input" maxLength={200} />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="ver-notes" className="label">Anything else <span className="text-faint font-normal">(optional)</span></label>
              <textarea id="ver-notes" placeholder="Anything that helps confirm who you are — e.g. years in business, a shop location…"
                value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3} className="input resize-none" maxLength={500} />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full mt-6">
            <Send className="w-4 h-4" />
            {submitting ? "Submitting…" : "Submit verification request"}
          </button>
        </form>
      )}
    </div>
  );
}
