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
          <p className="text-[#7a9a7e]">Last updated: December 2026</p>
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
            h: "Paying safely",
            p: "Always view a property in person before paying any money. Confirm the identity of the person you are paying and get a written agreement. HousePlug Osogbo does not collect payments for properties and is not responsible for money you send to an agent or landlord.",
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
