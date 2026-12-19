import Link from "next/link";
import { YGELogoArt } from "./YGELogoArt";

interface YGEBrandLockupProps {
  className?: string;
}

export function YGEBrandLockup({ className = "" }: YGEBrandLockupProps) {
  return (
    <Link
      href="/"
      prefetch={true}
      aria-label="Youth for a Green Earth, home"
      className={`yge-brand-lockup ${className}`.trim()}
    >
      <span className="yge-brand-plate" aria-hidden="true">
        <YGELogoArt className="yge-brand-mark" />
      </span>
      <span className="brand-name">Youth for a Green Earth</span>
    </Link>
  );
}
