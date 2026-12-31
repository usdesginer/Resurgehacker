import Image from "next/image";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ExpertAvatar({
  name,
  image,
  size = "md",
}: {
  name: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "lg"
      ? "h-20 w-20 text-xl"
      : size === "sm"
      ? "h-10 w-10 text-xs"
      : "h-12 w-12 text-sm";

  if (image) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border border-[#DCE3DF] bg-[#17302C] ${dims}`}
      >
        <Image src={image} alt={name} fill className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#17302C] font-heading font-bold text-[#F5F4EE] ring-2 ring-[#F5F4EE] ${dims}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
