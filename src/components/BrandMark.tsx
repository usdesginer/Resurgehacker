import { Shield } from "lucide-react";

export function BrandMark({ logoUrl }: { logoUrl?: string | null }) {
  if (logoUrl) {
    return (
      <div className="flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt="ResurgeHacker logo"
          className="h-9 w-auto max-w-[170px] rounded-md object-contain"
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 text-white">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#17302C]">
        <Shield className="h-4.5 w-4.5 text-[#55E6B0]" />
      </span>
      <span className="font-heading text-lg font-bold tracking-tight text-white">
        Resurge<span className="text-[#B8D8CE]">Hacker</span>
      </span>
    </div>
  );
}
