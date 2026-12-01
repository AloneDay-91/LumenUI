import Link from "next/link";

import { LogoLockup } from "@/components/Logo";

export function SiteLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Planar"
      className="inline-flex items-center text-foreground"
    >
      <LogoLockup className="h-[18px]" />
    </Link>
  );
}
