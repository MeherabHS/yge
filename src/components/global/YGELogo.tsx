import Link from "next/link";
import { YGELogoArt } from "./YGELogoArt";

interface YGELogoProps {
  className?: string;
}

export function YGELogo({ className = "" }: YGELogoProps) {
  return (
    <Link
      href="/"
      aria-label="Youth for a Green Earth, home"
      className={`yge-logo ${className}`.trim()}
    >
      <YGELogoArt className="yge-logo-image" />
    </Link>
  );
}
