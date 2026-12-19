import Image from "next/image";
import type { TeamMember } from "@/content/team";
import { media } from "@/content/media";
import { TornPaperEdge } from "@/components/editorial/EditorialPrimitives";
import LeafFlowField from "@/components/sections/LeafFlowField";

export default function TeamHero({
  featuredMembers,
}: {
  featuredMembers: TeamMember[];
}) {
  return (
    <section
      className="team-hero leaf-flow-host"
      aria-labelledby="team-page-title"
      data-has-featured-members={featuredMembers.length > 0}
    >
      <div className="team-hero-background" aria-hidden="true">
        <Image
          src={media.heroDeltaCollage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="team-hero-background-image"
        />
      </div>
      <div className="team-hero-overlay" aria-hidden="true" />
      <div className="container-yge team-hero-content">
        <h1 id="team-page-title">
          <span>The people</span>
          <span>behind</span>
          <em>YGE.</em>
        </h1>
        <p>
          The youth-led team that plans YGE programs, runs its communication and
          builds its partnerships.
        </p>
      </div>
      <TornPaperEdge />
      <LeafFlowField tone="light" className="is-behind" />
    </section>
  );
}
