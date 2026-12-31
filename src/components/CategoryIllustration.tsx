import type { Category } from "@/lib/types";
import {
  Coins,
  Database,
  GlobeLock,
  Network,
  Shield,
  Smartphone,
  Wallet,
} from "lucide-react";

function CategoryIcon({
  iconName,
  className,
  strokeWidth,
}: {
  iconName: Category["iconName"];
  className: string;
  strokeWidth: number;
}) {
  switch (iconName) {
    case "globe-lock":
      return <GlobeLock className={className} strokeWidth={strokeWidth} />;
    case "network":
      return <Network className={className} strokeWidth={strokeWidth} />;
    case "smartphone":
      return <Smartphone className={className} strokeWidth={strokeWidth} />;
    case "database":
      return <Database className={className} strokeWidth={strokeWidth} />;
    case "coins":
      return <Coins className={className} strokeWidth={strokeWidth} />;
    case "wallet":
      return <Wallet className={className} strokeWidth={strokeWidth} />;
    default:
      return <Shield className={className} strokeWidth={strokeWidth} />;
  }
}

export function CategoryIllustration({
  iconName,
  variant = "icon",
}: {
  iconName: Category["iconName"];
  variant?: "icon" | "panel";
  compact?: boolean;
}) {
  if (variant === "panel") {
    return (
      <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#17302C]">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, rgba(85,230,176,0.25), transparent 50%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-[#0B1918] text-[#55E6B0] shadow-lg">
          <CategoryIcon
            iconName={iconName}
            className="h-8 w-8"
            strokeWidth={1.75}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] transition-colors duration-[180ms] group-hover:border-[#17302C] group-hover:bg-[#17302C] group-hover:text-[#55E6B0]">
      <CategoryIcon
        iconName={iconName}
        className="h-5 w-5"
        strokeWidth={1.85}
      />
    </div>
  );
}
