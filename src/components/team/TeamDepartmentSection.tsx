import type { CSSProperties } from "react";
import type { TeamDepartment, TeamMember } from "@/content/team";
import {
  PaperTexture,
  TornPaperEdge,
} from "@/components/editorial/EditorialPrimitives";
import LeadershipCard from "./LeadershipCard";
import TeamRoster from "./TeamRoster";

/** Accents dark enough that text on them must be light. */
const lightInkAccents = new Set(["#315FFF", "#0B6E8A"]);

interface TeamDepartmentSectionProps {
  department: TeamDepartment;
  members: TeamMember[];
}

export default function TeamDepartmentSection({
  department,
  members,
}: TeamDepartmentSectionProps) {
  const isLeadership = department.id === "leadership";
  const style = {
    "--team-accent": department.accent,
    "--team-accent-ink": lightInkAccents.has(department.accent.toUpperCase())
      ? "var(--color-paper-white)"
      : "var(--color-forest-ink)",
  } as CSSProperties;
  const count = `${members.length} ${members.length === 1 ? "person" : "people"}`;

  return (
    <section
      className={`team-department ${isLeadership ? "team-leadership" : "team-department-band"}`}
      style={style}
      aria-labelledby={`team-department-${department.id}`}
    >
      {isLeadership && <TornPaperEdge position="top" />}
      {isLeadership && <PaperTexture />}
      <div className="team-shell team-department-grid">
        <header className="team-department-heading">
          <h2 id={`team-department-${department.id}`}>{department.name}</h2>
          <p className="team-department-count">{count}</p>
          {department.description && <p>{department.description}</p>}
        </header>
        {isLeadership ? (
          <div className="team-leaders">
            {members.map((member, index) => (
              <LeadershipCard
                key={member.id}
                member={member}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <TeamRoster members={members} />
        )}
      </div>
    </section>
  );
}
