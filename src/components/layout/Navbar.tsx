"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, Home, User, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { User as SBUser } from "@supabase/supabase-js";
import { cn } from "@/lib/utils";

const links = [
  { href: "/",           label: "Home" },
  { href: "/properties", label: "Listings" },
  { href: "/requests",   label: "Requests" },
  { href: "/blog",       label: "Blog" },
  { href: "/about",      label: "About" },
  { href: "/contact",    label: "Contact" },
];

export function Navbar() {
  const [open, setOpen]         = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser]         = useState<SBUser | null>(null);
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <header className={cn("fixed top-0 left-0 right-0 z-50 bg-white border-b border-line transition-shadow duration-200", scrolled && "shadow-sm")}>
      <nav className="container-x h-16 flex items-center justify-between">

        {/* Logo — one name, one weight, no gimmicks */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-10 h-10 bg-brand-700 rounded-lg flex items-center justify-center flex-shrink-0">
            <Home className="w-5 h-5 text-white" strokeWidth={2.5} />
          </span>
          <span className="leading-tight">
            <span className="block text-[17px] font-bold tracking-tight text-ink">OsogboRent</span>
            <span className="block text-[10px] font-medium text-muted tracking-wide">Osogbo · Osun State</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href}
              className={cn(
                "px-3.5 py-2 text-sm font-medium rounded-lg transition-colors",
                pathname === l.href ? "text-brand-700 bg-brand-50" : "text-body hover:text-ink hover:bg-page"
              )}>
              {l.label}
            </Link>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link href="/dashboard" className="btn-outline text-[13px] py-2">Dashboard</Link>
              <button onClick={() => supabase.auth.signOut().then(() => location.href = "/")}
                className="flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-red-600 transition-colors">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="flex items-center gap-1.5 text-sm font-medium text-body hover:text-ink transition-colors">
                <User className="w-4 h-4" /> Sign in
              </Link>
              <Link href="/auth/signup" className="btn-primary text-[13px] py-2.5">
                List a property
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-page"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-line shadow-lg animate-fade-in">
          <div className="px-5 py-4 space-y-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                className={cn(
                  "block px-4 py-3 rounded-lg text-body font-medium transition-colors",
                  pathname === l.href ? "text-brand-700 bg-brand-50" : "hover:bg-page hover:text-ink"
                )}>
                {l.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-line space-y-2">
              {user
                ? <Link href="/dashboard" onClick={() => setOpen(false)} className="btn-primary w-full">Dashboard</Link>
                : <>
                    <Link href="/auth/login" onClick={() => setOpen(false)} className="btn-outline w-full">Sign in</Link>
                    <Link href="/auth/signup" onClick={() => setOpen(false)} className="btn-primary w-full">List a property</Link>
                  </>
              }
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
