import { ShieldAlert } from "lucide-react";

export function SafetyBanner() {
  return (
    <div role="alert" className="sticky top-16 z-40 bg-red-700 text-white shadow-sm">
      <div className="container-x flex items-center justify-center gap-2 py-2.5 text-center text-[13px] font-bold leading-snug sm:text-sm">
        <ShieldAlert className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
        <span>DON&apos;T PAY ONLINE. Verify first. Meet physically before any transaction.</span>
      </div>
    </div>
  );
}
