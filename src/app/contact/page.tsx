import Link from "next/link";
import { Metadata } from "next";
import { MapPin, Mail, MessageCircle, Search, Send } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us | OsogboRent",
  description: "Get in touch with OsogboRent — or go straight to the listings and talk to an agent on WhatsApp.",
};

/* The old contact page had a form that waited 1.2 seconds and showed
   "Message Sent!" — the message went nowhere. A fake success is worse
   than no form. The honest contact paths are the ones that actually
   work: email us, post a request, or browse and message an agent. */
export default function ContactPage() {
  return (
    <div className="container-x py-12 max-w-4xl">
      <div className="text-center mb-10">
        <p className="eyebrow mb-1">Contact</p>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Get in touch</h1>
        <p className="text-muted text-[15px] mt-2 max-w-xl mx-auto">
          Looking for a property? The fastest route is the listings — every one
          has the agent's WhatsApp. For anything else, email us.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <a href="mailto:info@osogborent.com" className="bg-white rounded-xl border border-line shadow-card p-5 hover:shadow-card-hover transition-shadow">
          <span className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mb-3">
            <Mail className="w-5 h-5 text-brand-700" />
          </span>
          <h2 className="font-semibold text-ink text-[15px]">Email us</h2>
          <p className="text-[13px] text-body mt-1">info@osogborent.com</p>
          <p className="text-xs text-faint mt-1">For questions, corrections or partnership enquiries.</p>
        </a>

        <Link href="/requests" className="bg-white rounded-xl border border-line shadow-card p-5 hover:shadow-card-hover transition-shadow">
          <span className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mb-3">
            <Send className="w-5 h-5 text-brand-700" />
          </span>
          <h2 className="font-semibold text-ink text-[15px]">Post a request</h2>
          <p className="text-[13px] text-body mt-1">Tell agents what you need</p>
          <p className="text-xs text-faint mt-1">Type, area, budget — agents with a match reach out on WhatsApp.</p>
        </Link>

        <Link href="/properties" className="bg-white rounded-xl border border-line shadow-card p-5 hover:shadow-card-hover transition-shadow">
          <span className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mb-3">
            <Search className="w-5 h-5 text-brand-700" />
          </span>
          <h2 className="font-semibold text-ink text-[15px]">Browse listings</h2>
          <p className="text-[13px] text-body mt-1">Houses, shops and land in Osogbo</p>
          <p className="text-xs text-faint mt-1">Chat with the agent directly from any listing.</p>
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-line shadow-card p-6 sm:p-8">
        <h2 className="font-semibold text-ink mb-4">Where we are</h2>
        <div className="space-y-3 text-sm">
          <p className="flex items-center gap-2.5 text-body">
            <MapPin className="w-4 h-4 text-brand-700 flex-shrink-0" />Osogbo, Osun State, Nigeria
          </p>
          <p className="flex items-center gap-2.5 text-body">
            <Mail className="w-4 h-4 text-brand-700 flex-shrink-0" />info@osogborent.com
          </p>
          <p className="flex items-center gap-2.5 text-body">
            <MessageCircle className="w-4 h-4 text-brand-700 flex-shrink-0" />
            For a specific property, message the agent on WhatsApp from the listing page.
          </p>
        </div>
      </div>
    </div>
  );
}
