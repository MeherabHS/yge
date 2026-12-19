"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  PaperTexture,
  RiverContour,
  TornPaperEdge,
} from "@/components/editorial/EditorialPrimitives";
import { media } from "@/content/media";
import LeafFlowField from "@/components/sections/LeafFlowField";

export default function WorkHero() {
  return (
    <section className="work-hero leaf-flow-host" aria-labelledby="work-title">
      <PaperTexture />
      <RiverContour className="work-hero-contours" />
      <div className="work-shell work-hero-grid">
        <div className="work-hero-copy">
          <motion.h1
            id="work-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>Every YGE program,</span>
            <em>in one place.</em>
          </motion.h1>
          <p>
            Climate education, youth advocacy, creative media and community work
            across Bangladesh, with the date, place and status of each.
          </p>
        </div>
        <motion.div
          className="work-hero-artwork"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="work-hero-collage">
            <div className="work-hero-image">
              <Image
                src={media.workHeroPlaceholder}
                alt="Editorial collage of Bangladesh delta waterways, campus architecture, botanical drawings and a traditional riverboat."
                fill
                priority
                sizes="(max-width: 767px) 100vw, 55vw"
              />
            </div>
          </div>
        </motion.div>
      </div>
      <TornPaperEdge />
      <LeafFlowField tone="light" className="is-behind" />
    </section>
  );
}
