"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

interface PausableMarqueeProps {
  text: string;
  repeat: number;
  label: string;
  className: string;
  trackClassName: string;
}

/** A looping word strip with a pause control, so it can be stopped (WCAG 2.2.2). */
export function PausableMarquee({
  text,
  repeat,
  label,
  className,
  trackClassName,
}: PausableMarqueeProps) {
  const [paused, setPaused] = useState(false);
  return (
    <section
      className={`${className} pausable-marquee`}
      aria-label={label}
      data-paused={paused ? "true" : undefined}
    >
      <div className={trackClassName}>
        <span>{text.repeat(repeat)}</span>
        <span aria-hidden="true">{text.repeat(repeat)}</span>
      </div>
      <button
        type="button"
        className="marquee-toggle"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        <span className="sr-only">
          {paused ? "Play the moving words" : "Pause the moving words"}
        </span>
      </button>
    </section>
  );
}
