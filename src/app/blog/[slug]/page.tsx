import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { AdInArticle, AdBanner } from "@/components/ads/GoogleAdsense";

const posts: Record<string, {
  title: string; excerpt: string; image: string; date: string; readTime: string; category: string; content: string;
}> = {
  "cheap-houses-in-osogbo": {
    title: "Cheap Houses in Osogbo: What ₦500k Gets You",
    excerpt: "What you can actually rent for ₦500,000 in Osogbo — the areas, the trade-offs, and what to check before you pay.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=600&fit=crop",
    date: "2024-04-15", readTime: "6 min read", category: "Renting",
    content: `
## What ₦500,000 actually gets you in Osogbo

If you have ₦500,000 for a year's rent in Osogbo, you are not looking at the bottom of the market — you are looking at solid, comfortable options in most areas of town.

### A 2-bedroom flat in Dada Estate

Dada Estate remains one of the most popular areas for young families. For ₦400,000–₦500,000 a year, you can find a decent 2-bedroom flat with tiled floors, water, and a fenced compound. The estate is quiet, close to good schools, and about 10 minutes from the city centre.

### A 3-bedroom in Ogo-Oluwa

Ogo-Oluwa offers more space for your money. A 3-bedroom flat here typically goes for ₦350,000–₦500,000. The trade-off is that some streets are less developed, so check the road and water situation before you commit.

### A self-contained in Oke-Fia

If you are single or a young couple, a self-contained apartment in Oke-Fia costs ₦250,000–₦400,000. You will be in the heart of town with easy access to markets, banks, and transport.

## What to check before you pay

- **Water supply:** Ask if the compound has a borehole. Public water in Osogbo is not reliable.
- **Electricity:** Some areas get better supply than others. Ask the neighbours.
- **Road access:** Especially during rainy season — some streets flood.
- **Landlord reputation:** Talk to existing tenants if you can.

## The bottom line

₦500,000 is a realistic budget for a comfortable 2-bedroom flat in most areas of Osogbo. You don't need to stretch to ₦800,000 or more unless you want a newly built property in the most expensive estates.
    `,
  },
  "shops-for-rent-in-osogbo": {
    title: "Shops for Rent in Osogbo: Best Locations for Your Business",
    excerpt: "From Oke-Fia to Gbongan Road — where to find a shop that actually gets customers, and what the rent looks like.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop",
    date: "2024-05-02", readTime: "5 min read", category: "Business",
    content: `
## Where to rent a shop in Osogbo

Location is everything for a shop. A great shop in a dead street will struggle, while an average shop on a busy road can thrive.

### Oke-Fia — the commercial heart

Oke-Fia is the busiest commercial area in Osogbo. Shop rents here range from ₦500,000 to ₦2,000,000 per year depending on size and exact position. A small shop on a side street costs less than a shop facing the main road.

### Gbongan Road — growing fast

Gbongan Road is developing quickly with new estates and businesses. Rents are lower than Oke-Fia — typically ₦300,000 to ₦800,000 — and the area is attracting more foot traffic every year.

### Dada Estate — for neighbourhood businesses

If your customers are local residents, Dada Estate makes sense. A shop here costs ₦200,000–₦500,000 per year. Good for provision stores, pharmacies, and salons.

## Tips for renting a shop

- **Visit at different times of day** to see real foot traffic.
- **Check the rent structure** — some landlords want 2 years upfront.
- **Ask about the previous tenant** — why did they leave?
- **Negotiate** — shop rents in Osogbo are almost always negotiable.
    `,
  },
  "best-areas-to-live-in-osogbo": {
    title: "Best Areas to Live in Osogbo",
    excerpt: "Dada Estate, Ogo-Oluwa, Oke-Fia and more — a straight look at the areas people actually want to live in.",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&h=600&fit=crop",
    date: "2024-05-20", readTime: "8 min read", category: "Guides",
    content: `
## The best areas to live in Osogbo

Osogbo has grown a lot in the last few years. Here is an honest look at the areas people actually want to live in.

### Dada Estate

The most popular residential area in Osogbo. Well-planned streets, good security, and a strong community feel. Mostly 2–3 bedroom flats and bungalows. Rent: ₦400,000–₦1,200,000 per year.

### Ogo-Oluwa

A large, established area with a mix of old and new buildings. More affordable than Dada Estate, with rents from ₦300,000–₦700,000. Good for families who want space without the premium price.

### Oke-Fia

The city centre. Best if you want to be close to everything — markets, offices, transport. Rents are higher here and the area is busier and noisier, but the convenience is real.

### Igbona

A growing area with new developments. Quieter than the centre, with more land available. Good for people building their own house.

### Stadium Road

Close to the stadium and government offices. A mix of residential and commercial, with decent roads and infrastructure.

## How to choose

Think about your daily life: where do you work, where do your children go to school, how do you move around? The "best" area is the one that fits your routine — not the most expensive one.
    `,
  },
  "property-prices-osogbo-2024": {
    title: "Property Prices in Osogbo",
    excerpt: "Prices for houses, flats, shops and land across Osogbo's main areas, from our 2024 guide.",
    image: "https://images.unsplash.com/photo-1560520031-3a4dc4e9de0c?w=1200&h=600&fit=crop",
    date: "2024-06-10", readTime: "7 min read", category: "Market",
    content: `
## Property prices in Osogbo

Here is what property actually costs in Osogbo, based on listings on our platform and conversations with local agents.

### Houses for rent

- Self-contained: ₦150,000–₦400,000 per year
- 1-bedroom flat: ₦250,000–₦500,000 per year
- 2-bedroom flat: ₦400,000–₦800,000 per year
- 3-bedroom flat: ₦500,000–₦1,200,000 per year
- 3-bedroom bungalow: ₦600,000–₦1,500,000 per year

### Houses for sale

- 3-bedroom bungalow: ₦8,000,000–₦20,000,000
- 4-bedroom duplex: ₦15,000,000–₦35,000,000
- Land (half plot): ₦1,500,000–₦5,000,000
- Land (full plot): ₦3,000,000–₦10,000,000

### Shops for rent

- Small shop: ₦200,000–₦500,000 per year
- Medium shop (main road): ₦500,000–₦1,500,000 per year
- Large shop / warehouse: ₦1,000,000–₦3,000,000 per year

## What affects the price

**Location** matters most — Dada Estate and Oke-Fia command higher prices than newer areas. **Condition** matters too — a newly renovated flat costs more than an old one in the same street. And **negotiation** is normal in Osogbo. The asking price is rarely the final price.

## A note on these figures

Prices change with the economy. Use these as a guide for budgeting, then check current listings on OsogboRent for today's prices.
    `,
  },
};

export function generateStaticParams() {
  return Object.keys(posts).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = posts[params.slug];
  if (!post) return { title: "Post not found | OsogboRent" };
  return { title: `${post.title} | OsogboRent`, description: post.excerpt };
}

function renderContent(content: string) {
  const blocks = content.trim().split(/\n\n+/);
  return blocks.map((block, i) => {
    const lines = block.trim().split("\n");
    if (lines[0].startsWith("## ")) {
      return <h2 key={i} className="text-xl font-bold tracking-tight text-ink mt-8 mb-3">{lines[0].replace("## ", "")}</h2>;
    }
    if (lines[0].startsWith("### ")) {
      return <h3 key={i} className="text-lg font-semibold text-ink mt-6 mb-2">{lines[0].replace("### ", "")}</h3>;
    }
    if (lines[0].startsWith("- ")) {
      return (
        <ul key={i} className="list-disc pl-5 space-y-1.5 text-[15px] text-body leading-relaxed my-4">
          {lines.map((line, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: line.replace(/^- /, "").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />
          ))}
        </ul>
      );
    }
    return (
      <p key={i} className="text-[15px] text-body leading-relaxed my-4"
        dangerouslySetInnerHTML={{ __html: block.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />
    );
  });
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = posts[params.slug];
  if (!post) notFound();

  const slugs = Object.keys(posts);
  const currentIndex = slugs.indexOf(params.slug);
  const prevPost = currentIndex > 0 ? { slug: slugs[currentIndex - 1], ...posts[slugs[currentIndex - 1]] } : null;
  const nextPost = currentIndex < slugs.length - 1 ? { slug: slugs[currentIndex + 1], ...posts[slugs[currentIndex + 1]] } : null;

  return (
    <article className="container-x py-8 max-w-3xl">
      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink mb-6">
        <ArrowLeft className="w-4 h-4" /> All guides
      </Link>

      <span className="badge-rent mb-3">{post.category}</span>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight">{post.title}</h1>

      <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4" />
          {new Date(post.date).toLocaleDateString("en-NG", { month: "long", day: "numeric", year: "numeric" })}
        </span>
        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{post.readTime}</span>
      </div>

      {/* The figures in these guides are from 2024. Say so plainly
          instead of letting the page look current. */}
      <p className="mt-5 bg-page border border-line rounded-lg px-4 py-3 text-[13px] text-body leading-relaxed">
        This guide was first published in {new Date(post.date).getFullYear()}. Prices quoted inside are from that
        year — check the current listings for today's prices.
      </p>

      <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-line mt-6">
        <Image src={post.image} alt={post.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 768px" priority />
      </div>

      <div className="mt-6">{renderContent(post.content)}</div>

      <AdInArticle />

      <div className="bg-brand-700 rounded-2xl px-6 py-8 text-center text-white mt-10">
        <h2 className="text-xl font-bold tracking-tight">Find your place in Osogbo</h2>
        <p className="text-white/75 mt-2 text-sm">Browse the listings, or post a request and let agents come to you.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-5">
          <Link href="/properties" className="btn-on-dark">Browse listings</Link>
          <Link href="/requests" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-white/30 text-white font-semibold text-sm rounded-lg hover:bg-white/10 transition-colors">
            Post a request
          </Link>
        </div>
      </div>

      <nav className="flex justify-between mt-8 pt-6 border-t border-line">
        {prevPost ? (
          <Link href={`/blog/${prevPost.slug}`} className="flex items-center gap-2 text-sm font-medium text-body hover:text-ink max-w-[45%]">
            <ArrowLeft className="w-4 h-4 flex-shrink-0" />
            <span className="line-clamp-1">{prevPost.title}</span>
          </Link>
        ) : <span />}
        {nextPost && (
          <Link href={`/blog/${nextPost.slug}`} className="flex items-center gap-2 text-sm font-medium text-body hover:text-ink max-w-[45%] ml-auto">
            <span className="line-clamp-1">{nextPost.title}</span>
            <ArrowRight className="w-4 h-4 flex-shrink-0" />
          </Link>
        )}
      </nav>
      <AdBanner />
    </article>
  );
}
