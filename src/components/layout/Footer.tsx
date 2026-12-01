import Link from "next/link";
import { Home, MapPin, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-brand-700 text-white">
      <div className="container-x py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <Link href="/" className="flex items-center gap-2.5 mb-4">
            <span className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" strokeWidth={2.5} />
            </span>
            <span className="leading-tight">
              <span className="block text-[17px] font-bold tracking-tight">OsogboRent</span>
              <span className="block text-[10px] font-medium text-white/60 tracking-wide">Osogbo · Osun State</span>
            </span>
          </Link>
          <p className="text-white/65 text-[13px] leading-relaxed mb-5">
            Houses, shops and land for rent and sale in Osogbo, Osun State.
          </p>
          <div className="space-y-2 text-[13px] text-white/65">
            <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gold-400 flex-shrink-0" />Osogbo, Osun State, Nigeria</div>
            <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gold-400 flex-shrink-0" />info@osogborent.com</div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-4 text-sm">Properties</h4>
          <ul className="space-y-2 text-[13px] text-white/65">
            {[["Houses for Rent", "/properties?purpose=rent"], ["Houses for Sale", "/properties?purpose=sale"],
              ["Shops for Rent", "/properties?type=shop"], ["Apartments", "/properties?type=apartment"],
              ["Land for Sale", "/properties?type=land"]].map(([l, h]) => (
              <li key={h}><Link href={h} className="hover:text-white transition-colors">{l}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-4 text-sm">Areas in Osogbo</h4>
          <ul className="space-y-2 text-[13px] text-white/65">
            {[["Dada Estate", "Dada+Estate"], ["Ogo-Oluwa", "Ogo-Oluwa"], ["Oke-Fia", "Oke-Fia"],
              ["Stadium Road", "Stadium+Road"], ["Igbona", "Igbona"], ["Gbongan Road", "Gbongan+Road"]].map(([l, a]) => (
              <li key={a}><Link href={`/properties?area=${a}`} className="hover:text-white transition-colors">{l}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-4 text-sm">Guides</h4>
          <ul className="space-y-2 text-[13px] text-white/65">
            {[["Cheap Houses in Osogbo", "cheap-houses-in-osogbo"],
              ["Shops for Rent", "shops-for-rent-in-osogbo"],
              ["Best Areas to Live", "best-areas-to-live-in-osogbo"],
              ["Property Prices", "property-prices-osogbo-2024"],
              ["Post a Property Request", "/requests"]].map(([l, s]) => (
              <li key={s}><Link href={s.startsWith("/") ? s : `/blog/${s}`} className="hover:text-white transition-colors">{l}</Link></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white/50 text-xs">© {new Date().getFullYear()} OsogboRent. All rights reserved.</p>
          <p className="text-white/50 text-xs">Listings are posted by local agents in Osogbo.</p>
        </div>
      </div>
    </footer>
  );
}
