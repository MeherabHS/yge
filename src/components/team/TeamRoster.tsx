"use client";

import { useRef, useState } from "react";
import type { TeamMember } from "@/content/team";
import TeamPhoto, { memberInitials } from "./TeamPhoto";

/**
 * A department's members as a directory list. On a fine pointer, a portrait
 * of the hovered member glides along the column beside the list; rows sweep
 * in the department colour. Touch and keyboard users get the same rows without the
 * floating card.
 */
export default function TeamRoster({ members }: { members: TeamMember[] }) {
  const [active, setActive] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const roster = event.currentTarget;
    const box = roster.getBoundingClientRect();
    // Keep the portrait (centred 125px above y) below the department heading.
    const heading = roster.parentElement?.querySelector<HTMLElement>(
      ".team-department-heading",
    );
    const floor = (heading?.offsetHeight ?? 0) + 141;
    const y = Math.max(event.clientY - box.top, floor);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      previewRef.current?.style.setProperty("--y", `${y}px`);
    });
  };

  const current = active === null ? null : members[active];

  return (
    <div
      className="team-roster"
      onPointerMove={follow}
      onPointerLeave={() => setActive(null)}
    >
      <ul className="team-roster-list">
        {members.map((member, index) => (
          <li
            key={member.id}
            className="team-roster-row"
            data-pending={member.name ? undefined : "true"}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(index);
            }}
          >
            <span className="team-roster-chip" aria-hidden="true">
              {memberInitials(member) ?? "YGE"}
            </span>
            <span className="team-roster-name">
              {member.name ?? "To be announced"}
            </span>
            <span className="team-roster-role">{member.role}</span>
          </li>
        ))}
      </ul>
      <div
        ref={previewRef}
        className="team-roster-preview"
        data-visible={current ? "true" : undefined}
        aria-hidden="true"
      >
        {current && (
          <TeamPhoto
            key={current.id}
            member={current}
            sizes="220px"
            className="team-roster-portrait"
          />
        )}
      </div>
    </div>
  );
}
