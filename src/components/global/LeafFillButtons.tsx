"use client";

import { useEffect } from "react";
import { LEAF_BIG, LEAF_SMALL } from "./logo-art";

/** Buttons that fill with leaves on hover or keyboard focus. */
export const LEAF_FILL_SELECTOR = [
  ".ink-button",
  ".lime-button",
  ".dark-button",
  ".nav-join",
  ".contact-submit:not(:disabled)",
  ".contact-email-button",
  ".yge-error-primary",
  ".paper-link",
].join(", ");

const SHAPES = [
  { d: LEAF_BIG, cx: 641, cy: 383, size: 141 },
  { d: LEAF_SMALL, cx: 752, cy: 376, size: 88 },
];

const LIGHT = ["#fbf9f3", "#f2efe7", "#e4ecd9", "#dfe8dc", "#eef3e6"];
const GREEN = ["#36b857", "#45c766", "#2a9a55", "#5fd17a", "#3fae5c"];

interface FallingLeaf {
  x: number;
  y: number;
  vy: number;
  sway: number;
  phase: number;
  angle: number;
  spin: number;
  size: number;
  shape: number;
  color: string;
}

interface Run {
  canvas: HTMLCanvasElement;
  frame: number;
  leaving: boolean;
}

const runs = new WeakMap<HTMLElement, Run>();

function isLight(color: string) {
  const m = color.match(/\d+(\.\d+)?/g);
  if (!m) return false;
  const [r, g, b] = m.map(Number);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

/**
 * On hover or focus, leaves from the YGE logo drift into the button and pile
 * up until they fill it; the label changes colour once the pile reaches it.
 * On leave the pile fades out. Mounted once; works on every matching button
 * through event delegation. Under reduced motion the CSS fallback fills the
 * button with flat colour instead.
 */
export function LeafFillButtons() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.dataset.leafFill = "on";
    const paths = SHAPES.map((shape) => ({
      ...shape,
      path: new Path2D(shape.d),
    }));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const start = (button: HTMLElement) => {
      const existing = runs.get(button);
      if (existing && !existing.leaving) return;
      if (existing) {
        cancelAnimationFrame(existing.frame);
        existing.canvas.remove();
      }

      const box = button.getBoundingClientRect();
      const width = box.width;
      const height = box.height;
      const canvas = document.createElement("canvas");
      canvas.className = "leaf-fill-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      button.prepend(canvas);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);

      const fill = getComputedStyle(button)
        .getPropertyValue("--leaf-fill")
        .trim();
      const probe = document.createElement("span");
      probe.style.color = fill;
      document.body.append(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      const palette = isLight(resolved) ? LIGHT : GREEN;

      const run: Run = { canvas, frame: 0, leaving: false };
      runs.set(button, run);

      const falling: FallingLeaf[] = [];
      const landed: FallingLeaf[] = [];
      let level = 0; // height of the pile, from the bottom
      let filled = false;
      let last = performance.now();
      let owed = 0; // leaves due but not yet spawned

      const spawn = () => {
        const size = 8 + Math.random() * 7;
        falling.push({
          x: Math.random() * width,
          y: -size - Math.random() * 10,
          vy: 1.8 + Math.random() * 1.6,
          sway: 0.6 + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.18,
          size,
          shape: Math.random() < 0.55 ? 1 : 0,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      };

      const draw = (leaf: FallingLeaf) => {
        const shape = paths[leaf.shape];
        const scale = leaf.size / shape.size;
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.angle);
        ctx.scale(scale, scale);
        ctx.translate(-shape.cx, -shape.cy);
        ctx.fillStyle = leaf.color;
        ctx.fill(shape.path, "evenodd");
        ctx.restore();
      };

      const tick = (now: number) => {
        if (run.leaving) return;
        // Time-based so the fill takes the same time at 60Hz or 144Hz.
        const k = Math.min(3, (now - last) / 16.67);
        last = now;
        owed += filled ? 0 : (Math.ceil(width / 60) + 1) * k;
        while (owed >= 1) {
          spawn();
          owed -= 1;
        }

        ctx.clearRect(0, 0, width, height);
        // The pile: a solid bed under the landed leaves, a little below them.
        const bed = Math.max(0, level - 6);
        ctx.fillStyle = palette[1];
        ctx.fillRect(0, height - bed, width, bed);
        for (const leaf of landed) draw(leaf);

        for (let i = falling.length - 1; i >= 0; i--) {
          const leaf = falling[i];
          leaf.phase += 0.12 * k;
          leaf.y += leaf.vy * k;
          leaf.x += Math.sin(leaf.phase) * leaf.sway * k;
          leaf.angle += leaf.spin * k;
          const floor = height - level - leaf.size * 0.25;
          if (leaf.y >= floor) {
            leaf.y = floor;
            landed.push(leaf);
            falling.splice(i, 1);
            level = Math.min(
              height + 8,
              level + (leaf.size * leaf.size * 0.5) / width,
            );
            continue;
          }
          draw(leaf);
        }

        if (!filled && level >= height * 0.5) {
          button.dataset.leafFilled = "true";
        }
        if (level >= height + 8 && falling.length === 0) {
          filled = true;
          return; // settled: the canvas keeps the last frame
        }
        run.frame = requestAnimationFrame(tick);
      };
      run.frame = requestAnimationFrame(tick);
    };

    const stop = (button: HTMLElement) => {
      const run = runs.get(button);
      if (!run || run.leaving) return;
      run.leaving = true;
      cancelAnimationFrame(run.frame);
      delete button.dataset.leafFilled;
      run.canvas.classList.add("is-leaving");
      window.setTimeout(() => {
        if (runs.get(button) === run) runs.delete(button);
        run.canvas.remove();
      }, 380);
    };

    const target = (event: Event) =>
      (event.target as Element | null)?.closest?.(
        LEAF_FILL_SELECTOR,
      ) as HTMLElement | null;

    const onOver = (event: PointerEvent) => {
      const button = target(event);
      if (button && event.pointerType !== "touch") start(button);
    };
    const onOut = (event: PointerEvent) => {
      const button = target(event);
      if (!button) return;
      const next = event.relatedTarget as Node | null;
      if (next && button.contains(next)) return;
      if (button.matches(":focus-visible")) return;
      stop(button);
    };
    const onFocusIn = (event: FocusEvent) => {
      const button = target(event);
      if (button && button.matches(":focus-visible")) start(button);
    };
    const onFocusOut = (event: FocusEvent) => {
      const button = target(event);
      if (button && !button.matches(":hover")) stop(button);
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      delete document.documentElement.dataset.leafFill;
    };
  }, []);

  return null;
}
