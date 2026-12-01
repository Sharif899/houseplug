import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { Clock, ArrowRight } from "lucide-react";
import { AdBanner } from "@/components/ads/GoogleAdsense";

export const metadata: Metadata = {
  title: "Property Guides & Tips | OsogboRent Blog",
  description: "Practical guides to renting and buying property in Osogbo — prices, areas, and what to check before you pay.",
};

const posts = [
  {
    slug: "cheap-houses-in-osogbo",
    title: "Cheap Houses in Osogbo: What ₦500k Gets You",
    excerpt: "What you can actually rent for ₦500,000 in Osogbo — the areas, the trade-offs, and what to check before you pay.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=500&fit=crop",
    date: "2024-04-15",
    readTime: "6 min read",
    category: "Renting",
  },
  {
    slug: "shops-for-rent-in-osogbo",
    title: "Shops for Rent in Osogbo: Best Locations for Your Business",
    excerpt: "From Oke-Fia to Gbongan Road — where to find a shop that actually gets customers, and what the rent looks like.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=500&fit=crop",
    date: "2024-05-02",
    readTime: "5 min read",
    category: "Business",
  },
  {
    slug: "best-areas-to-live-in-osogbo",
    title: "Best Areas to Live in Osogbo",
    excerpt: "Dada Estate, Ogo-Oluwa, Oke-Fia and more — a straight look at the areas people actually want to live in.",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=500&fit=crop",
    date: "2024-05-20",
    readTime: "8 min read",
    category: "Guides",
  },
  {
    slug: "property-prices-osogbo-2024",
    title: "Property Prices in Osogbo",
    excerpt: "Prices for houses, flats, shops and land across Osogbo's main areas, from our 2024 guide.",
    image: "https://images.unsplash.com/photo-1560520031-3a4dc4e9de0c?w=800&h=500&fit=crop",
    date: "2024-06-10",
    readTime: "7 min read",
    category: "Market",
  },
];

export default function BlogPage() {
  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <div className="container-x py-8">
      <div className="mb-8">
        <p className="eyebrow mb-1">Guides</p>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Property guides for Osogbo</h1>
        <p className="text-sm text-muted mt-1">Practical notes on renting and buying here — prices, areas, and what to check before you pay.</p>
      </div>

      {/* Featured post */}
      <Link href={`/blog/${featured.slug}`} className="group block bg-white rounded-xl border border-line shadow-card overflow-hidden mb-8 hover:shadow-card-hover transition-shadow">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[280px] bg-line">
            <Image src={featured.image} alt={featured.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-center">
            <span className="badge-rent w-fit mb-3">{featured.category}</span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink group-hover:text-brand-700 transition-colors leading-snug">
              {featured.title}
            </h2>
            <p className="text-[15px] text-body mt-3 leading-relaxed">{featured.excerpt}</p>
            <p className="text-[13px] text-faint mt-4 flex items-center gap-3">
              <span>{new Date(featured.date).toLocaleDateString("en-NG", { month: "long", day: "numeric", year: "numeric" })}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{featured.readTime}</span>
            </p>
          </div>
        </div>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rest.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="group bg-white rounded-xl border border-line shadow-card overflow-hidden hover:shadow-card-hover transition-shadow">
            <div className="relative aspect-[16/10] bg-line">
              <Image src={post.image} alt={post.title} fill className="object-cover group-hover:scale-[1.03] transition-transform duration-300" sizes="(max-width: 768px) 100vw, 33vw" />
            </div>
            <div className="p-5">
              <span className="badge-rent mb-2.5">{post.category}</span>
              <h3 className="font-semibold text-ink text-[15px] leading-snug group-hover:text-brand-700 transition-colors">
                {post.title}
              </h3>
              <p className="text-[13px] text-body mt-2 line-clamp-2 leading-relaxed">{post.excerpt}</p>
              <p className="text-xs text-faint mt-3 flex items-center gap-3">
                <span>{new Date(post.date).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.readTime}</span>
              </p>
            </div>
          </Link>
        ))}
      </div>

      <AdBanner />

      <div className="bg-brand-700 rounded-2xl px-6 py-10 text-center text-white mt-10">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Ready to find your place?</h2>
        <p className="text-white/75 mt-2 text-[15px]">Browse the listings in Osogbo, or post a request and let agents come to you.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <Link href="/properties" className="btn-on-dark">Browse listings <ArrowRight className="w-4 h-4" /></Link>
          <Link href="/requests" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-white/30 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors">
            Post a request
          </Link>
        </div>
      </div>
    </div>
  );
}
