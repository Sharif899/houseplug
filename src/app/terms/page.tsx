import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use — HousePlug Osogbo",
  description: "The terms for using HousePlug Osogbo to find and list property in Osogbo, Osun State.",
};

export default function TermsPage() {
  return (
    <div className="bg-[#F4F8F5] min-h-screen">
      <div className="bg-white border-b border-[#ddeae0] py-10 px-7">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-[32px] font-extrabold text-[#1C2B22] mb-2">Terms of Use</h1>
          <p className="text-[#7a9a7e]">Last updated: 17 December 2026</p>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-7 py-10 space-y-6">
        {[
          {
            h: "What HousePlug Osogbo does",
            p: "HousePlug Osogbo is a listing platform for houses, apartments, shops, offices, and land in Osogbo, Osun State. We connect property seekers with agents and landlords. We are not a party to any rent or sale agreement made between you and an agent or landlord.",
          },
          {
            h: "Listing honestly",
            p: "If you list a property, the details, price, and photos must be true and current. You must have the right to list the property. We may remove listings that are false, misleading, or no longer available, and we may suspend accounts that repeatedly post false listings.",
          },
          {
            h: "OsogboRent lists property only",
            p: "OsogboRent is a listing service only. We do not own, manage, let, sell or inspect listed property. We do not collect rent, deposits, agency fees, inspection fees or sale money, and we never ask anyone to pay into an OsogboRent account for a property. Any payment is made directly between the seeker and the agent or landlord, outside OsogboRent, and OsogboRent is not a party to that payment or agreement.",
          },
          {
            h: "Verify before you pay",
            p: "Do not pay online. Meet physically, inspect the property, verify the identity of the agent or landlord, and verify ownership or authority to let or sell before any transaction. Ask for documents that prove that authority and check them carefully. A listing, photo, phone number or verified badge on OsogboRent is not a guarantee of ownership, availability, price or honesty.",
          },
          {
            h: "Written agreement and receipts",
            p: "Before paying, get a written agreement signed by both sides stating the property, amount, purpose of every payment, period covered, refund terms and the full name of the person receiving the money. Pay only in a traceable way where possible and collect a signed receipt for every payment. Keep chats, call records, transfer proof, agreements, receipts and photos. Without evidence, a dispute may be impossible to resolve.",
          },
          {
            h: "Agent duties",
            p: "Agents must list only property they are authorised to offer, use true photos and details, state the full price and every fee, and remove unavailable property promptly. Agents must never claim OsogboRent collected, holds, guarantees or will refund any money. False listings, pressure to pay before inspection, impersonation or refusal to provide written agreement and receipt may lead to listing removal and account suspension.",
          },
          {
            h: "Reports and disputes",
            p: "Report a suspicious agent or listing through the contact page or WhatsApp with the listing link and your evidence. We may review the evidence, contact the agent, remove a listing or suspend an account. OsogboRent cannot recover money paid outside the platform, decide ownership, or replace the police, a lawyer or a court. Suspected fraud should also be reported to the police with your evidence.",
          },
          {
            h: "Your account",
            p: "You are responsible for keeping your account password safe and for everything done with your account. Tell us at hello@houseplug.ng if you think someone else has used your account.",
          },
          {
            h: "Our content",
            p: "The guides and price ranges in our blog are general information about the Osogbo market, not a promise that any specific property is available at a stated price. Always confirm the current price with the agent before you decide.",
          },
          {
            h: "Changes to these terms",
            p: "We may update these terms from time to time. The date at the top of this page shows when they were last updated. Continuing to use the site after a change means you accept the updated terms.",
          },
        ].map(s => (
          <div key={s.h} className="bg-white rounded-[14px] border border-[#ddeae0] p-7">
            <h2 className="text-[18px] font-extrabold text-[#1C2B22] mb-3">{s.h}</h2>
            <p className="text-[13.5px] text-[#5a7a62] leading-[1.85]">{s.p}</p>
          </div>
        ))}
        <Link href="/" className="inline-flex items-center gap-2 text-[13px] font-semibold text-brand-500 hover:text-brand-600 transition-colors">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
