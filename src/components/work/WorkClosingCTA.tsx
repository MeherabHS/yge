"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  CampaignStamp,
  PaperTexture,
  TornPaperEdge,
} from "@/components/editorial/EditorialPrimitives";
import LeafFlowField from "@/components/sections/LeafFlowField";

export default function WorkClosingCTA() {
  return (
    <section
      className="work-closing leaf-flow-host"
      aria-labelledby="work-closing-title"
    >
      <TornPaperEdge position="top" />
      <PaperTexture />
      <div className="work-shell work-closing-grid">
        <h2 id="work-closing-title">Start something with us.</h2>
        <p>
          Young people, schools, universities and communities can collaborate
          with YGE to turn environmental ideas into practical action.
        </p>
        <Link href="/contact" className="dark-button">
          Contact YGE <ArrowRight aria-hidden="true" />
        </Link>
        <CampaignStamp dark />
      </div>
      <LeafFlowField tone="ink" density={0.7} className="is-behind" />
    </section>
  );
}
