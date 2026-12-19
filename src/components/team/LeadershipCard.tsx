import { ArrowUpRight } from "lucide-react";
import type { TeamMember } from "@/content/team";
import TeamPhoto from "./TeamPhoto";

export default function LeadershipCard({
  member,
  priority = false,
}: {
  member: TeamMember;
  priority?: boolean;
}) {
  const socialLinks = Object.entries(member.social ?? {}).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );
  const name = member.name ?? "To be announced";

  return (
    <article className="team-leader">
      <TeamPhoto
        member={member}
        priority={priority}
        leaves
        className="team-leader-portrait"
        sizes="(max-width: 620px) 92vw, (max-width: 1024px) 44vw, 400px"
      />
      <div className="team-leader-copy">
        <h3>{name}</h3>
        <p>{member.role}</p>
        {member.bio && <p className="team-leader-bio">{member.bio}</p>}
        {socialLinks.length > 0 && (
          <ul className="team-social-links" aria-label={`${name} online`}>
            {socialLinks.map(([network, href]) => (
              <li key={network}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${name} on ${network} (opens in a new tab)`}
                >
                  {network}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
