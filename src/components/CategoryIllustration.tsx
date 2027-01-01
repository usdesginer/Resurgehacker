import Image from "next/image";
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

const SERVICE_IMAGE_BY_SLUG: Record<string, string> = {
  "web-database-security": "/images/services/web-database-security.jpg",
  "network-security": "/images/services/network-security.jpg",
  "mobile-app-security": "/images/services/mobile-app-security.jpg",
  "database-access": "/images/services/database-access.jpg",
  "crypto-recovery": "/images/services/crypto-recovery.jpg",
  "crypto-wallet-recovery": "/images/services/crypto-wallet-recovery.jpg",
};

const SERVICE_IMAGE_BY_ICON: Record<Category["iconName"], string> = {
  "globe-lock": "/images/services/web-database-security.jpg",
  network: "/images/services/network-security.jpg",
  smartphone: "/images/services/mobile-app-security.jpg",
  database: "/images/services/database-access.jpg",
  coins: "/images/services/crypto-recovery.jpg",
  wallet: "/images/services/crypto-wallet-recovery.jpg",
  shield: "/images/trust-server-room.jpg",
};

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
  slug,
  image,
  alt = "Cybersecurity service",
  variant = "card",
  compact = false,
}: {
  iconName: Category["iconName"];
  slug?: string;
  image?: string | null;
  alt?: string;
  variant?: "card" | "panel" | "icon";
  compact?: boolean;
}) {
  const resolvedSrc =
    image ||
    (slug ? SERVICE_IMAGE_BY_SLUG[slug] : undefined) ||
    SERVICE_IMAGE_BY_ICON[iconName] ||
    "/images/trust-server-room.jpg";

  if (variant === "icon") {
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

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#17302C] ${
        variant === "panel"
          ? "h-48 rounded-2xl border border-white/10"
          : compact
          ? "h-32 rounded-xl border border-[#DCE3DF]"
          : "h-40 rounded-xl border border-[#DCE3DF]"
      }`}
    >
      <Image
        src={resolvedSrc}
        alt={alt}
        fill
        unoptimized
        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-105"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1918]/80 via-[#0B1918]/20 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B1918]/85 text-[#55E6B0] backdrop-blur-sm">
        <CategoryIcon
          iconName={iconName}
          className="h-4.5 w-4.5"
          strokeWidth={1.85}
        />
      </div>
    </div>
  );
}
