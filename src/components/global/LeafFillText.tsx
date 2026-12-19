"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { LEAF_BIG, LEAF_SMALL } from "./logo-art";

const SHAPES = [
  { d: LEAF_BIG, cx: 641, cy: 383, size: 141 },
  { d: LEAF_SMALL, cx: 752, cy: 376, size: 88 },
];

const PALETTES = {
  /** Near-white leaves for white headlines on dark ground. */
  paper: {
    leaves: ["#f2efe7", "#e7ecdf", "#fbf9f3", "#dfe8dc", "#eef3e6"],
    bed: "#e9e6dc",
  },
  /** Forest leaves a few shades above the dark footer. */
  forest: {
    leaves: ["#1b6646", "#1f7550", "#23805a", "#2a8f61", "#1d6b3a"],
    bed: "#175c40",
  },
  acid: {
    leaves: ["#36b857", "#45c766", "#2fa94e", "#5fd17a", "#3fae5c"],
    bed: "#2fa94e",
  },
  coral: {
    leaves: ["#ff5b55", "#ff7a70", "#f2483f", "#ff8f86", "#e8524b"],
    bed: "#f2524b",
  },
} as const;

type PaletteName = keyof typeof PALETTES;
const COLUMN = 4;

interface Glyph {
  ch: string;
  x: number;
  baseline: number;
  font: string;
  accent: boolean;
}

interface Leaf {
  x: number;
  y: number;
  vy: number;
  sway: number;
  phase: number;
  angle: number;
  spin: number;
  size: number;
  shape: number;
  tint: number;
}

interface LeafFillTextProps {
  as?: "h1" | "h2" | "p" | "span";
  id?: string;
  className?: string;
  /** Leaves for the text. */
  palette?: PaletteName;
  /** Leaves for any part marked `data-leaf-accent`. */
  accent?: PaletteName;
  "aria-hidden"?: boolean;
  children: ReactNode;
}

/**
 * Text that fills with leaves. When it comes into view, leaves from the YGE
 * logo fall into the outlined letters and pile up until every letter is full.
 * The text stays real text (headings keep their meaning); the leaves are a
 * canvas behind it, masked to the exact glyphs the browser rendered, across
 * any number of lines and fonts. Mark a part with `data-leaf-accent` to give
 * it the accent leaves. Under reduced motion the letters are drawn full.
 */
export function LeafFillText({
  as = "span",
  id,
  className = "",
  palette = "paper",
  accent = "acid",
  "aria-hidden": ariaHidden,
  children,
}: LeafFillTextProps) {
  const wrapRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const text = textRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !text || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const paths = SHAPES.map((shape) => ({
      ...shape,
      path: new Path2D(shape.d),
    }));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const base = PALETTES[palette];
    const accentPalette = PALETTES[accent];

    const baseLayer = document.createElement("canvas");
    const accentLayer = document.createElement("canvas");
    const baseMask = document.createElement("canvas");
    const accentMask = document.createElement("canvas");
    const bctx = baseLayer.getContext("2d");
    const actx = accentLayer.getContext("2d");
    const bmask = baseMask.getContext("2d");
    const amask = accentMask.getContext("2d");
    if (!bctx || !actx || !bmask || !amask) return;

    let width = 0;
    let height = 0;
    let glyphs: Glyph[] = [];
    let hasAccent = false;
    let heights = new Float32Array(0);
    let landed: Leaf[] = [];
    let falling: Leaf[] = [];
    let started = false;
    let frame = 0;
    let owed = 0;
    let last = 0;
    let leafScale = 1;
    let destroyed = false;
    const ascents = new Map<string, number>();

    const ascentOf = (font: string, fallback: number) => {
      const known = ascents.get(font);
      if (known !== undefined) return known;
      ctx.font = font;
      const value = ctx.measureText("H").fontBoundingBoxAscent || fallback;
      ascents.set(font, value);
      return value;
    };

    // Read where the browser drew every letter, line by line.
    const measure = (keepPile = false) => {
      const origin = wrap.getBoundingClientRect();
      const found: (Glyph & { top: number })[] = [];
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let biggest = 0;
      const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const value = node.nodeValue ?? "";
        const parent = node.parentElement ?? text;
        const style = getComputedStyle(parent);
        const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const size = parseFloat(style.fontSize);
        biggest = Math.max(biggest, size);
        const upper = style.textTransform === "uppercase";
        const isAccent = Boolean(parent.closest("[data-leaf-accent]"));
        const ascent = ascentOf(font, size * 0.9);
        for (let i = 0; i < value.length; i++) {
          if (!value[i].trim()) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const box = range.getBoundingClientRect();
          if (!box.width) continue;
          const top = box.top - origin.top;
          found.push({
            ch: upper ? value[i].toUpperCase() : value[i],
            x: box.left - origin.left,
            top,
            baseline: top + ascent,
            font,
            accent: isAccent,
          });
          minX = Math.min(minX, box.left - origin.left);
          minY = Math.min(minY, top);
          maxX = Math.max(maxX, box.right - origin.left);
          maxY = Math.max(maxY, box.bottom - origin.top);
        }
      }
      range.detach();
      if (!found.length) return false;

      leafScale = Math.max(0.45, biggest / 140);
      const pad = 8;
      const left = Math.floor(minX - pad);
      const top = Math.floor(minY - pad);
      const nextWidth = Math.ceil(maxX - minX + pad * 2);
      const nextHeight = Math.ceil(maxY - minY + pad * 2);
      const sameBox = nextWidth === width && nextHeight === height;
      width = nextWidth;
      height = nextHeight;
      glyphs = found.map((g) => ({
        ...g,
        x: g.x - left,
        baseline: g.baseline - top,
      }));
      hasAccent = glyphs.some((g) => g.accent);

      canvas.style.left = `${left}px`;
      canvas.style.top = `${top}px`;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      if (!sameBox) {
        for (const c of [
          canvas,
          baseLayer,
          accentLayer,
          baseMask,
          accentMask,
        ]) {
          c.width = Math.round(width * dpr);
          c.height = Math.round(height * dpr);
        }
        for (const c of [ctx, bctx, actx, bmask, amask]) {
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }
      // One mask per palette: the letters exactly as the browser set them.
      const groups: [CanvasRenderingContext2D, boolean][] = [
        [bmask, false],
        [amask, true],
      ];
      for (const [m, isAccent] of groups) {
        m.clearRect(0, 0, width, height);
        m.textBaseline = "alphabetic";
        m.fillStyle = "#000";
        for (const g of glyphs) {
          if (g.accent !== isAccent) continue;
          m.font = g.font;
          m.fillText(g.ch, g.x, g.baseline);
        }
      }
      if (keepPile && sameBox) return true;
      heights = new Float32Array(Math.ceil(width / COLUMN) + 1);
      landed = [];
      falling = [];
      owed = 0;
      return true;
    };

    const makeLeaf = (): Leaf => ({
      x: Math.random() * width,
      y: -20 - Math.random() * 30,
      vy: (5 + Math.random() * 3) * leafScale,
      sway: (0.5 + Math.random()) * leafScale,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.14,
      size: (10 + Math.random() * 10) * leafScale,
      shape: Math.random() < 0.55 ? 1 : 0,
      tint: Math.floor(Math.random() * 5),
    });

    const land = (leaf: Leaf) => {
      const col = Math.max(
        0,
        Math.min(heights.length - 1, Math.floor(leaf.x / COLUMN)),
      );
      const reach = Math.ceil(leaf.size / COLUMN);
      const bump = leaf.size * 0.85;
      for (let i = -reach; i <= reach; i++) {
        const c = col + i;
        if (c < 0 || c >= heights.length) continue;
        heights[c] = Math.min(
          height + 20,
          heights[c] + bump * (1 - Math.abs(i) / (reach + 1)),
        );
      }
      for (let c = 1; c < heights.length - 1; c++) {
        const avg = (heights[c - 1] + heights[c] + heights[c + 1]) / 3;
        heights[c] += (avg - heights[c]) * 0.3;
      }
      landed.push(leaf);
    };

    const floorAt = (x: number) =>
      height -
      heights[
        Math.max(0, Math.min(heights.length - 1, Math.floor(x / COLUMN)))
      ];

    const drawLeaf = (
      c: CanvasRenderingContext2D,
      leaf: Leaf,
      colors: readonly string[],
    ) => {
      const shape = paths[leaf.shape];
      const scale = leaf.size / shape.size;
      c.save();
      c.translate(leaf.x, leaf.y);
      c.rotate(leaf.angle);
      c.scale(scale, scale);
      c.translate(-shape.cx, -shape.cy);
      c.fillStyle = colors[leaf.tint];
      c.fill(shape.path, "evenodd");
      c.restore();
    };

    const paintLayer = (
      c: CanvasRenderingContext2D,
      colors: { leaves: readonly string[]; bed: string },
      mask: HTMLCanvasElement,
    ) => {
      c.clearRect(0, 0, width, height);
      c.fillStyle = colors.bed;
      c.beginPath();
      c.moveTo(0, height);
      for (let i = 0; i < heights.length; i++) {
        c.lineTo(i * COLUMN, height - Math.max(0, heights[i] - 8 * leafScale));
      }
      c.lineTo(width, height);
      c.closePath();
      c.fill();
      for (const leaf of landed) drawLeaf(c, leaf, colors.leaves);
      for (const leaf of falling) drawLeaf(c, leaf, colors.leaves);
      // Keep only what falls inside this palette's letters.
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "destination-in";
      c.drawImage(mask, 0, 0);
      c.restore();
    };

    const draw = () => {
      paintLayer(bctx, base, baseMask);
      if (hasAccent) paintLayer(actx, accentPalette, accentMask);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(baseLayer, 0, 0);
      if (hasAccent) ctx.drawImage(accentLayer, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const minHeight = () => {
      let min = Infinity;
      for (const h of heights) min = Math.min(min, h);
      return min;
    };

    const advance = (k: number) => {
      const full = minHeight() >= height;
      if (!full) {
        // Pour in proportion to the area so long titles fill as fast.
        owed += Math.max(2, (width * height) / 22000) * k;
        while (owed >= 1) {
          falling.push(makeLeaf());
          owed -= 1;
        }
      }
      for (let i = falling.length - 1; i >= 0; i--) {
        const leaf = falling[i];
        leaf.phase += 0.09 * k;
        leaf.y += leaf.vy * k;
        leaf.x += Math.sin(leaf.phase) * leaf.sway * k;
        leaf.angle += leaf.spin * k;
        const floor = floorAt(leaf.x) - leaf.size * 0.2;
        if (leaf.y >= floor) {
          leaf.y = floor;
          falling.splice(i, 1);
          land(leaf);
        }
      }
      return full && falling.length === 0;
    };

    const settle = () => {
      let guard = 0;
      while (!advance(3) && guard++ < 8000) {
        /* fast-forward to full letters */
      }
      draw();
    };

    let ticks = 0;
    const tick = (now: number) => {
      if (destroyed) return;
      const k = Math.min(3, (now - last) / 16.67);
      last = now;
      // Re-read the letters now and then: late font swaps or re-wrapping
      // must never leave the leaves out of line with the outlines.
      if (++ticks % 20 === 0) measure(true);
      const finished = advance(k);
      draw();
      if (!finished) frame = requestAnimationFrame(tick);
      else
        window.setTimeout(() => {
          if (destroyed) return;
          measure(true);
          draw();
        }, 400);
    };

    const start = () => {
      if (started) return;
      started = true;
      if (reduced) {
        settle();
        return;
      }
      // Let the first-visit brand reveal finish before the leaves pour.
      const reveal = document.querySelector(".brand-reveal");
      const revealing = reveal && getComputedStyle(reveal).display !== "none";
      const wait = revealing ? Math.max(0, 2100 - performance.now()) : 0;
      window.setTimeout(() => {
        if (destroyed) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }, wait);
    };

    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    document.fonts.ready.then(() => {
      if (destroyed || !measure()) return;
      wrap.dataset.leaves = "on";
      draw();
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) start();
        },
        { threshold: 0.4 },
      );
      io.observe(wrap);
      let lastWidth = wrap.clientWidth;
      ro = new ResizeObserver(() => {
        if (Math.abs(wrap.clientWidth - lastWidth) < 1) return;
        lastWidth = wrap.clientWidth;
        cancelAnimationFrame(frame);
        if (!measure()) return;
        if (started) settle();
        else draw();
      });
      ro.observe(wrap);
    });

    return () => {
      destroyed = true;
      cancelAnimationFrame(frame);
      io?.disconnect();
      ro?.disconnect();
      delete wrap.dataset.leaves;
    };
  }, [palette, accent]);

  // Any of the allowed tags; typed as one so the ref fits.
  const Tag = as as "p";
  return (
    <Tag
      ref={wrapRef as React.RefObject<HTMLParagraphElement>}
      id={id}
      className={`leaf-fill-text ${className}`.trim()}
      aria-hidden={ariaHidden || undefined}
    >
      <canvas
        ref={canvasRef}
        className="leaf-fill-text-canvas"
        aria-hidden="true"
      />
      <span ref={textRef} className="leaf-fill-text-inner">
        {children}
      </span>
    </Tag>
  );
}
