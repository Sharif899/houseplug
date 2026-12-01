import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GoogleAdsense } from "@/components/ads/GoogleAdsense";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://osogborent.com";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "OsogboRent — Houses & Shops for Rent and Sale in Osogbo",
    template: "%s | OsogboRent",
  },
  description:
    "Houses, flats, shops and land for rent and sale in Osogbo, Osun State. Listed by local agents — talk to the agent directly on WhatsApp. Free to browse.",
  keywords: ["houses for rent Osogbo", "property sale Osogbo", "shops for rent Osogbo", "Osun State real estate"],
  icons: [{ rel: "icon", url: "/favicon.svg", type: "image/svg+xml" }],
  openGraph: { type: "website", locale: "en_NG", url: APP_URL, siteName: "OsogboRent" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <GoogleAdsense clientId={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID} />
      </head>
      <body className="min-h-screen flex flex-col bg-page font-sans">
        <Navbar />
        <main className="flex-1 pt-[64px]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
