import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — HousePlug Osogbo",
  description: "How HousePlug Osogbo collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#F4F8F5] min-h-screen">
      <div className="bg-white border-b border-[#ddeae0] py-10 px-7">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-[32px] font-extrabold text-[#1C2B22] mb-2">Privacy Policy</h1>
          <p className="text-[#7a9a7e]">Last updated: December 2026</p>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-7 py-10 space-y-6">
        {[
          {
            h: "What we collect",
            p: "When you create an account, we collect your name, email address, and phone or WhatsApp number so agents and property seekers can reach you. When you list a property, we collect the listing details and photos you upload. When you post a property request or send us a message through the contact form, we collect the details you type into the form.",
          },
          {
            h: "How we use it",
            p: "Your information is used to run the platform: to show your listings, to connect property seekers with agents through WhatsApp, and to answer messages you send us. Your WhatsApp number is only shown to agents who respond to a request you posted. We never sell your personal data to anyone.",
          },
          {
            h: "What we do not collect",
            p: "We do not collect payment card details on this site. We do not ask for your bank details, national identity number, or passwords beyond the password you choose for your own account.",
          },
          {
            h: "Cookies and analytics",
            p: "We use cookies to keep you signed in. We use privacy friendly analytics to count visits to our pages so we can see which areas and listings people look for most. Analytics does not identify you by name.",
          },
          {
            h: "Your choices",
            p: "You can ask us to correct or delete your account and listings at any time by writing to hello@houseplug.ng. Deleting your account removes your profile and your listings from the public site.",
          },
          {
            h: "Staying safe",
            p: "Never send money to anyone before you have viewed a property in person and confirmed who you are dealing with. HousePlug Osogbo does not collect rent or sale payments on behalf of agents. If a listing looks suspicious, report it to us and we will look into it.",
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
