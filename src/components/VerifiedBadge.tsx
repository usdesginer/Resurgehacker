import { ShieldCheck } from "lucide-react";

export function VerifiedBadge({
  label = "Verified expert",
  size = "sm",
  variant = "light",
}: {
  label?: string;
  size?: "sm" | "md";
  variant?: "light" | "dark";
}) {
  const toneClass =
    variant === "dark"
      ? "border-white/15 bg-white/10 text-[#E2ECE9]"
      : "border-[#C5E4D6] bg-[#EDF7F2] text-[#166E4E]";

  const iconTone = variant === "dark" ? "text-[#55E6B0]" : "text-[#16835C]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium ${toneClass} ${
        size === "md" ? "px-3 py-1 text-xs" : "px-2.5 py-0.5 text-[11px]"
      }`}
    >
      <ShieldCheck
        className={size === "md" ? `h-3.5 w-3.5 ${iconTone}` : `h-3 w-3 ${iconTone}`}
      />
      <span>{label}</span>
    </span>
  );
}
