import {
  EMBLEM_VIEWBOX,
  LEAF_BIG,
  LEAF_SMALL,
  LOGO_SRC,
  LOGO_VIEWBOX,
} from "./logo-art";

interface YGELogoArtProps {
  /** "full" is the whole official mark; "emblem" is the figure and its sprout. */
  variant?: "full" | "emblem";
  /** Leaves now and then drift down from the sprout. Off under reduced motion. */
  falling?: boolean;
  /** Accessible name. Omit when a parent already names the logo. */
  title?: string;
  className?: string;
}

/**
 * The YGE logo as vector art. The body comes from the cached SVG file; the two
 * sprout leaves are drawn here so they can sway, and a few copies fall softly.
 * Colours follow --yge-logo-ink and --yge-logo-leaf.
 */
export function YGELogoArt({
  variant = "full",
  falling = true,
  title,
  className = "",
}: YGELogoArtProps) {
  return (
    <svg
      viewBox={variant === "full" ? LOGO_VIEWBOX : EMBLEM_VIEWBOX}
      className={`yge-logo-art yge-logo-art-${variant} ${className}`.trim()}
      {...(title
        ? { role: "img", "aria-label": title }
        : { "aria-hidden": true, focusable: false })}
    >
      <use href={`${LOGO_SRC}#body`} />
      <g className="yge-sprout">
        <path className="yge-sprout-leaf yge-sprout-big" d={LEAF_BIG} />
        <path className="yge-sprout-leaf yge-sprout-small" d={LEAF_SMALL} />
      </g>
      {falling && (
        <g className="yge-falling" aria-hidden="true">
          <path className="yge-fall yge-fall-1" d={LEAF_SMALL} />
          <path className="yge-fall yge-fall-2" d={LEAF_BIG} />
          <path className="yge-fall yge-fall-3" d={LEAF_SMALL} />
        </g>
      )}
    </svg>
  );
}
