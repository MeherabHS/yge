"use client";

import Image from "next/image";
import { useState } from "react";
import type { TeamMember } from "@/content/team";
import { YGELogoArt } from "@/components/global/YGELogoArt";

export function memberInitials(member: TeamMember) {
  if (member.initials) return member.initials;
  if (!member.name) return null;

  return member.name
    .replaceAll(".", "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0])
    .join("");
}

interface TeamPhotoProps {
  member: TeamMember;
  priority?: boolean;
  sizes?: string;
  className?: string;
  /** Let leaves drift from the emblem on the monogram portrait. */
  leaves?: boolean;
}

/**
 * A member portrait. Until a photo is added in content/team.ts, it shows the
 * member's monogram over the YGE emblem; a photo replaces it with no other
 * change.
 */
export default function TeamPhoto({
  member,
  priority = false,
  sizes = "(max-width: 560px) 92vw, (max-width: 1024px) 44vw, 260px",
  className = "",
  leaves = false,
}: TeamPhotoProps) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const failed = failedPhoto === member.photo;

  const showPhoto = Boolean(member.photo) && !failed;
  const initials = memberInitials(member);

  return (
    <div className={`team-photo ${className}`.trim()}>
      {showPhoto ? (
        <Image
          src={member.photo as string}
          alt={
            member.photoAlt ??
            `${member.name}, ${member.role} at Youth for a Green Earth`
          }
          fill
          priority={priority}
          sizes={sizes}
          onError={() => setFailedPhoto(member.photo)}
          style={{
            objectFit: "cover",
            objectPosition: member.photoPosition ?? "center 24%",
          }}
        />
      ) : (
        <div className="team-monogram" aria-hidden="true">
          <span className="team-monogram-flood" />
          <YGELogoArt
            variant="emblem"
            falling={leaves}
            className="team-monogram-emblem"
          />
          <strong>{initials ?? "YGE"}</strong>
        </div>
      )}
    </div>
  );
}
