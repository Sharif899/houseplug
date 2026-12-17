"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, Mail, Lock, User, Phone, Eye, EyeOff, AlertTriangle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
    whatsapp: "",
    role: "agent" as "agent" | "seeker",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }
    if (!agreed) {
      setError("Please accept the safety terms before creating your account");
      setLoading(false);
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      // The users table only knows the roles "user" (someone looking for a
      // home), "agent" and "admin" — a seeker signs up as a plain user.
      const dbRole = form.role === "agent" ? "agent" : "user";
      const { data, error: err } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            name: form.name,
            phone: form.phone,
            whatsapp: form.whatsapp || form.phone,
            role: dbRole,
            terms_accepted_at: new Date().toISOString(),
            agent_agreement_accepted: form.role === "agent",
          },
        },
      });

      if (err) throw err;
      if (data.user) {
        const { error: profileError } = await supabase.from("users").insert({
          id: data.user.id,
          email: form.email,
          name: form.name,
          phone: form.phone,
          whatsapp: form.whatsapp || form.phone,
          role: dbRole,
          is_verified: false,
        });
        if (profileError) console.error("Profile creation error:", profileError);
        setSuccess(true);
        setTimeout(() => router.push("/dashboard"), 2000);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="bg-white rounded-xl border border-line shadow-card p-8 max-w-md text-center">
          <CheckCircle2 className="w-12 h-12 text-brand-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold tracking-tight text-ink">Account created</h2>
          <p className="text-sm text-body mt-2">
            Welcome to OsogboRent! Please check your email to confirm your account.
            Taking you to your dashboard…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="w-10 h-10 bg-brand-700 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" strokeWidth={2.5} />
            </span>
            <span className="leading-tight text-left">
              <span className="block text-lg font-bold tracking-tight text-ink">OsogboRent</span>
              <span className="block text-[10px] font-medium text-muted tracking-wide">Osogbo · Osun State</span>
            </span>
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-line shadow-card p-6 sm:p-8">
          <h1 className="text-xl font-bold tracking-tight text-ink text-center">Create your account</h1>
          <p className="text-sm text-muted text-center mt-1 mb-6">List properties or find your next home</p>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg px-4 py-3 mb-5 flex gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="label">I am joining as</span>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setForm({ ...form, role: "agent" })}
                  className={`py-2.5 rounded-lg border text-sm font-semibold transition-colors ${form.role === "agent" ? "bg-brand-700 text-white border-brand-700" : "bg-white border-line text-body hover:border-muted"}`}>
                  An agent
                </button>
                <button type="button" onClick={() => setForm({ ...form, role: "seeker" })}
                  className={`py-2.5 rounded-lg border text-sm font-semibold transition-colors ${form.role === "seeker" ? "bg-brand-700 text-white border-brand-700" : "bg-white border-line text-body hover:border-muted"}`}>
                  Looking for a home
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="name" className="label">Full name</label>
              <div className="relative">
                <User className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="name" type="text" required placeholder="Your full name"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input pl-10" />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="email" type="email" required placeholder="you@example.com"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input pl-10" />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="label">Phone number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="phone" type="tel" required placeholder="e.g. 0803 123 4567"
                  value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input pl-10" />
              </div>
            </div>

            <div>
              <label htmlFor="whatsapp" className="label">WhatsApp number <span className="text-faint font-normal">(optional, defaults to your phone number)</span></label>
              <div className="relative">
                <Phone className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="whatsapp" type="tel" placeholder="e.g. 0803 123 4567"
                  value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="input pl-10" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="password" type={showPassword ? "text" : "password"} required placeholder="At least 6 characters"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input pl-10 pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">Confirm password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="confirmPassword" type={showPassword ? "text" : "password"} required placeholder="Repeat your password"
                  value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="input pl-10" />
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-line bg-page p-3 text-[13px] leading-relaxed text-body">
              <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 flex-shrink-0" />
              <span>
                I agree to the <Link href="/terms" target="_blank" className="font-semibold text-brand-700 underline">Terms of Use</Link>.
                {form.role === "agent" ? " As an agent, I will list only property I am authorised to offer, use true details and photos, never claim OsogboRent handles or guarantees payments, and provide written agreements and receipts." : " I understand OsogboRent lists property only, does not handle payments, and I must verify ownership and meet physically before any transaction."}
              </span>
            </label>

            <button type="submit" disabled={loading || !agreed} className="btn-primary w-full disabled:opacity-50">
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-line text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-semibold text-brand-700 hover:text-brand-600">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
