"use client";
import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Home, Mail, Lock, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { safeInternalPath } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const redirect = safeInternalPath(searchParams.get("redirect") || searchParams.get("redirectTo"));

  const supabase = createClient();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) throw err;
      if (data.user) {
        router.push(redirect);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "Sign-in failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-xl font-bold tracking-tight text-ink text-center">Welcome back</h1>
          <p className="text-sm text-muted text-center mt-1 mb-6">Sign in to manage your listings</p>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg px-4 py-3 mb-5 flex gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="email" type="email" required placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} className="input pl-10" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input id="password" type={showPassword ? "text" : "password"} required placeholder="Your password"
                  value={password} onChange={(e) => setPassword(e.target.value)} className="input pl-10 pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-line text-center text-sm text-muted">
            New to OsogboRent?{" "}
            <Link href="/auth/signup" className="font-semibold text-brand-700 hover:text-brand-600">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><p className="text-muted text-sm">Loading…</p></div>}>
      <LoginForm />
    </Suspense>
  );
}
