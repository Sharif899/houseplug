import Link from "next/link";
import { Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-x py-20 text-center">
      <span className="w-16 h-16 bg-page rounded-full flex items-center justify-center mx-auto mb-5">
        <SearchX className="w-8 h-8 text-muted" />
      </span>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Page not found</h1>
      <p className="text-muted text-[15px] mt-2 max-w-md mx-auto">
        This page does not exist, or it may have moved. Try the listings or the homepage instead.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">
        <Link href="/" className="btn-primary">
          <Home className="w-4 h-4" /> Back to homepage
        </Link>
        <Link href="/properties" className="btn-outline">Browse listings</Link>
      </div>
    </div>
  );
}
