"use client";

import { useEffect, useRef } from "react";
import { LEAF_BIG, LEAF_SMALL } from "@/components/global/logo-art";

/* ── 3D simplex noise (Stefan Gustavson's public-domain algorithm) ───────── */
const GRAD3 = [
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [1, 0, -1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, -1, 1],
  [0, 1, -1],
  [0, -1, -1],
];

function createNoise3D(seed = 7) {
  const perm = new Uint8Array(512);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

  const F3 = 1 / 3;
  const G3 = 1 / 6;
  return (x: number, y: number, z: number) => {
    const s0 = (x + y + z) * F3;
    const i = Math.floor(x + s0);
    const j = Math.floor(y + s0);
    const k = Math.floor(z + s0);
    const t = (i + j + k) * G3;
    const x0 = x - (i - t);
    const y0 = y - (j - t);
    const z0 = z - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 1, 0];
      else if (x0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 0, 1];
      else [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 1, 0, 1];
    } else if (y0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 0, 1, 1];
    else if (x0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 0, 1, 1];
    else [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 1, 1, 0];

    const corners = [
      [x0, y0, z0, 0, 0, 0],
      [x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, i1, j1, k1],
      [x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, i2, j2, k2],
      [x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3, 1, 1, 1],
    ];
    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;
    let n = 0;
    for (const [cx, cy, cz, di, dj, dk] of corners) {
      let tt = 0.6 - cx * cx - cy * cy - cz * cz;
      if (tt <= 0) continue;
      const g = GRAD3[perm[ii + di + perm[jj + dj + perm[kk + dk]]] % 12];
      tt *= tt;
      n += tt * tt * (g[0] * cx + g[1] * cy + g[2] * cz);
    }
    return 32 * n;
  };
}

/* The two sprout leaves from the YGE logo, centred on their own middle. */
const LEAF_SHAPES = [
  { d: LEAF_BIG, cx: 641, cy: 383, size: 141 },
  { d: LEAF_SMALL, cx: 752, cy: 376, size: 88 },
];

const TONES = {
  /** On forest-green grounds. */
  light: ["#36b857", "#7fcf8a", "#b9e6b5", "#2a9a55"],
  /** On cream paper. */
  forest: ["#1d6b3a", "#36b857", "#0a4636", "#7faf83"],
  /** On the acid-green band. */
  ink: ["#062a20", "#0a4636", "#1d6b3a"],
} as const;

const ALPHA = { light: 0.72, forest: 0.5, ink: 0.42 } as const;

interface Leaf {
  x: number;
  y: number;
  angle: number;
  spin: number;
  size: number;
  shape: number;
  color: string;
  alpha: number;
  phase: number;
}

interface LeafFlowFieldProps {
  tone?: keyof typeof TONES;
  /** Multiplies the number of leaves (1 is the default). */
  density?: number;
  className?: string;
}

/**
 * Leaves from the YGE logo drifting on a curl-noise wind. Each leaf follows
 * the curl of an evolving 3D noise field and turns with the flow; the pointer
 * stirs a small eddy. The canvas fills its section behind the content, sleeps
 * off-screen and in background tabs, and draws nothing under reduced motion.
 */
export default function LeafFlowField({
  tone = "light",
  density = 1,
  className = "",
}: LeafFlowFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const noise = createNoise3D(tone.length * 13);
    const shapes = LEAF_SHAPES.map((shape) => ({
      ...shape,
      path: new Path2D(shape.d),
    }));
    const palette = TONES[tone];
    const baseAlpha = ALPHA[tone];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const SCALE = 0.0018;
    const SPEED = 0.55;
    const EPS = 0.0001;
    let width = 0;
    let height = 0;
    let leaves: Leaf[] = [];
    let frame = 0;
    let running = false;
    let visible = false;
    let time = Math.random() * 100;
    const pointer = { x: 0, y: 0, active: false };

    const place = (leaf: Leaf, anywhere: boolean) => {
      if (anywhere) {
        leaf.x = Math.random() * width;
        leaf.y = Math.random() * height;
      } else {
        // Re-enter from a random edge so the field never empties.
        const edge = Math.floor(Math.random() * 4);
        leaf.x =
          edge === 1 ? width + 12 : edge === 3 ? -12 : Math.random() * width;
        leaf.y =
          edge === 0 ? -12 : edge === 2 ? height + 12 : Math.random() * height;
      }
    };

    const makeLeaf = (): Leaf => {
      const leaf: Leaf = {
        x: 0,
        y: 0,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        size: 9 + Math.random() * 11,
        shape: Math.random() < 0.55 ? 1 : 0,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: baseAlpha * (0.55 + Math.random() * 0.45),
        phase: Math.random() * Math.PI * 2,
      };
      place(leaf, true);
      return leaf;
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(
        Math.min(160, Math.max(24, (width * height) / 11000)) * density,
      );
      leaves = Array.from({ length: count }, makeLeaf);
    };

    // Curl of the noise potential: v = (dn/dy, -dn/dx).
    const curl = (x: number, y: number, z: number) => {
      const nx = x * SCALE;
      const ny = y * SCALE;
      const dx = (noise(nx + EPS, ny, z) - noise(nx - EPS, ny, z)) / (2 * EPS);
      const dy = (noise(nx, ny + EPS, z) - noise(nx, ny - EPS, z)) / (2 * EPS);
      return [dy, -dx];
    };

    const step = () => {
      frame = 0;
      if (!running) return;
      time += 0.0012;
      ctx.clearRect(0, 0, width, height);

      for (const leaf of leaves) {
        let [vx, vy] = curl(leaf.x, leaf.y, time);
        const len = Math.hypot(vx, vy) || 1;
        vx = (vx / len) * SPEED;
        vy = (vy / len) * SPEED + 0.12; // a little gravity

        if (pointer.active) {
          const ox = leaf.x - pointer.x;
          const oy = leaf.y - pointer.y;
          const d2 = ox * ox + oy * oy;
          if (d2 < 26000) {
            const d = Math.sqrt(d2) + 1;
            const pull = (1 - d2 / 26000) * 2.2;
            vx += (-oy / d) * pull + (ox / d) * pull * 0.35;
            vy += (ox / d) * pull + (oy / d) * pull * 0.35;
          }
        }

        leaf.x += vx;
        leaf.y += vy;
        // Turn toward the direction of travel, with a gentle flutter.
        const heading = Math.atan2(vy, vx) + Math.PI / 2;
        let diff = heading - leaf.angle;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        leaf.angle += diff * 0.04 + leaf.spin;
        leaf.phase += 0.05;

        if (
          leaf.x < -24 ||
          leaf.x > width + 24 ||
          leaf.y < -24 ||
          leaf.y > height + 24
        ) {
          place(leaf, false);
        }

        const shape = shapes[leaf.shape];
        const scale = leaf.size / shape.size;
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.angle + Math.sin(leaf.phase) * 0.25);
        // Flutter: the leaf narrows as it turns edge-on.
        ctx.scale(
          scale * (0.65 + 0.35 * Math.abs(Math.cos(leaf.phase))),
          scale,
        );
        ctx.translate(-shape.cx, -shape.cy);
        ctx.globalAlpha = leaf.alpha;
        ctx.fillStyle = leaf.color;
        ctx.fill(shape.path, "evenodd");
        ctx.restore();
      }
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const host = canvas.parentElement ?? canvas;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    const ro = new ResizeObserver(resize);

    resize();
    ro.observe(canvas);
    io.observe(canvas);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [tone, density]);

  return (
    <canvas
      ref={canvasRef}
      className={`leaf-flow-field ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
