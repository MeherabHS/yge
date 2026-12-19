"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ecoPapers } from "@/content/eco-papers";
import { getFeaturedStory } from "@/content/stories";
import { siteConfig } from "@/content/site";
import { media } from "@/content/media";
import { PausableMarquee } from "@/components/global/PausableMarquee";
import { YGELogoArt } from "@/components/global/YGELogoArt";
import LeafFlowField from "@/components/sections/LeafFlowField";

const manifesto =
  "EDUCATE  ·  ORGANIZE  ·  CREATE  ·  ADVOCATE  ·  ACT  ·  LEARN  ·  COLLABORATE  ·  RESTORE  ·  ";

const workAreas = [
  {
    title: "Climate Education",
    copy: "Art, discussion and hands-on sessions about the environment, in primary schools and universities.",
    href: "/stories/little-green-artists-story",
    tone: "forest",
    photo: "/images/stories/lga-photo-portrait.jpg",
    alt: "A young student at Little Green Artists holding a sapling and a recycled craft",
    position: "center 30%",
  },
  {
    title: "Youth Voice & Advocacy",
    copy: "Young Bangladeshis taking their climate demands into local and national debates.",
    href: "/stories/global-climate-strike-2025",
    tone: "river",
    photo: "/images/stories/gcs-2025-placards.jpg",
    alt: "Students holding placards at the Global Climate Strike 2025 in Dhaka",
    position: "center 35%",
  },
  {
    title: "Community Action",
    copy: "Local campaigns on plastic pollution, waste and restoration in Dhaka and beyond.",
    href: "/stories/adamjee-cantonment-3r-session",
    tone: "coral",
    photo: "/images/stories/acps-eco-bin-system.jpg",
    alt: "A YGE volunteer explaining a 3R waste-sorting bin system to students",
    position: "center 40%",
  },
  {
    title: "Creative Climate Media",
    copy: "Documentaries, photography and writing about environmental problems in Bangladesh.",
    href: "/work",
    tone: "teal",
    photo: "/images/events/gallery/letters-to-nature.jpg",
    alt: "Young people writing handwritten letters to nature at a YGE session",
    position: "center 45%",
  },
  {
    title: "Green Campus Network",
    copy: "Campus ambassadors working to make their universities greener.",
    href: "/stories/green-genesis-2026-recap",
    tone: "kingfisher",
    photo: "/images/stories/ambassadors-group.jpg",
    alt: "Green Genesis campus ambassadors standing together on a university lawn",
    position: "center 55%",
  },
];

function RiverContours() {
  return (
    <svg className="river-contours" viewBox="0 0 520 420" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, index) => (
        <path
          key={index}
          d={`M-60 ${90 + index * 22} C70 ${18 + index * 18}, 105 ${185 + index * 13}, 230 ${100 + index * 20} S410 ${42 + index * 22}, 580 ${120 + index * 17}`}
        />
      ))}
    </svg>
  );
}

function CampaignStamp({ light = false }: { light?: boolean }) {
  return (
    <div
      className={`campaign-stamp ${light ? "campaign-stamp-light" : ""}`}
      aria-label="Youth for a Green Earth campaign mark"
    >
      <span className="font-bengali">সবুজ পৃথিবীর জন্য</span>
      <YGELogoArt variant="emblem" falling={false} className="stamp-emblem" />
      <span className="font-bengali">আমরাই গড়ি</span>
    </div>
  );
}

function WorkAreaCard({
  area,
  index,
}: {
  area: (typeof workAreas)[number];
  index: number;
}) {
  const lead = index < 2;
  return (
    <article className={`work-area work-area-${area.tone}`}>
      <Link href={area.href} className="work-area-link">
        <div className="work-area-photo">
          <Image
            src={area.photo}
            alt={area.alt}
            fill
            sizes={
              lead
                ? "(min-width: 1024px) 34vw, (min-width: 760px) 50vw, 100vw"
                : "(min-width: 1024px) 23vw, (min-width: 760px) 50vw, 100vw"
            }
            style={{ objectFit: "cover", objectPosition: area.position }}
          />
        </div>
        <div className="work-area-copy">
          <h3>{area.title}</h3>
          <p>{area.copy}</p>
          <span className="work-area-arrow" aria-hidden="true">
            <ArrowRight />
          </span>
        </div>
      </Link>
    </article>
  );
}

function BangladeshActionMap() {
  return (
    <div className="bangladesh-graphic">
      <Image
        src={media.bangladeshActionMap}
        alt="Stylized map of Bangladesh with river and delta lines"
        width={1536}
        height={1536}
        sizes="(min-width: 1024px) 340px, 62vw"
        className="bangladesh-action-map-image h-auto w-full object-contain"
      />
    </div>
  );
}

export default function HomeEditorial() {
  const story = getFeaturedStory();
  return (
    <div className="home-editorial">
      <section className="editorial-hero" aria-labelledby="home-title">
        {/* Decorative background loop: muted, no controls, text sits on top. */}
        <video
          className="hero-collage hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/home/home-hero-poster.jpg"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source
            src="/videos/home-hero-mobile.mp4"
            type="video/mp4"
            media="(max-width: 767px)"
          />
          <source src="/videos/home-hero.mp4" type="video/mp4" />
        </video>
        <div className="hero-shade" aria-hidden="true" />
        <RiverContours />
        <div className="hero-copy">
          <motion.h1
            id="home-title"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            Young people
            <br /> in Bangladesh,
            <br />
            <strong>building a greener future</strong>
            <br />
            <em>since 2024.</em>
          </motion.h1>
          <p>{siteConfig.description}</p>
          <Link href="/work" className="ink-button">
            Explore our work <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="hero-stamp">
          <CampaignStamp />
        </div>
        <div className="torn-edge" aria-hidden="true" />
      </section>

      <PausableMarquee
        text={manifesto}
        repeat={4}
        label="Our manifesto"
        className="manifesto-marquee"
        trackClassName="marquee-track"
      />

      <section
        className="program-spread work-areas-section paper-surface"
        aria-labelledby="programs-title"
      >
        <LeafFlowField tone="forest" />
        <div className="program-intro">
          <h2 id="programs-title">
            Five areas
            <br />
            of work.
            <br />
            <em>
              All of them
              <br />
              youth-led.
            </em>
          </h2>
          <p className="work-areas-lede">
            Each card opens a story from one of these programs.
          </p>
          <Link href="/work" className="text-link">
            View all programs <ArrowRight aria-hidden="true" />
          </Link>
          <svg
            className="scribble-arrow"
            viewBox="0 0 130 90"
            aria-hidden="true"
          >
            <path d="M7 82c7-41 38-69 78-57 21 7 6 28-10 18-14-9 11-25 44-30M107 5l12 8-13 7" />
          </svg>
        </div>
        <div className="work-areas">
          {workAreas.map((area, index) => (
            <WorkAreaCard key={area.title} area={area} index={index} />
          ))}
        </div>
      </section>

      <section className="eco-feature" aria-labelledby="eco-title">
        <div className="eco-halftone" aria-hidden="true" />
        <LeafFlowField tone="light" />
        <div className="eco-copy">
          <h2 id="eco-title">
            Eco Papers,
            <br />
            <em>field notes for a changing climate.</em>
          </h2>
          <p>
            YGE&apos;s publication series brings youth research, environmental
            observation and ideas into public view.
          </p>
          <Link href="/eco-papers" className="lime-button">
            Explore Eco Papers <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="eco-covers" aria-label="Eco Paper issue index">
          {ecoPapers.map((paper, index) => (
            <article
              key={paper.slug}
              className={`eco-paper-entry cover-${index + 1}`}
            >
              <Link
                href={`/eco-papers/${paper.slug}`}
                className="eco-cover"
                style={{ aspectRatio: paper.coverAspectRatio ?? "3 / 4" }}
              >
                <Image
                  src={paper.coverImage}
                  alt={paper.coverAlt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 42vw, 82vw"
                  className="object-contain"
                />
              </Link>
              <Link
                className="eco-issue-link"
                href={`/eco-papers/${paper.slug}`}
              >
                <b>{paper.issueNumber}</b>
                <span>{paper.title}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {story && (
        <section
          className="field-stories paper-surface"
          aria-labelledby="stories-title"
        >
          <div className="map-column">
            <h2 id="stories-title">
              Stories from
              <br />
              the field,
              <br />
              <em>across Bangladesh.</em>
            </h2>
            <BangladeshActionMap />
            <CampaignStamp light />
          </div>
          <aside className="field-note" aria-label="Field note">
            <p>
              Environmental action begins by listening to the people who live
              closest to change.
            </p>
          </aside>
          <article className="featured-field-story">
            <Link
              href={`/stories/${story.slug}`}
              className="story-photo"
              tabIndex={-1}
              aria-hidden="true"
            >
              <Image
                src={story.heroImage}
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={92}
              />
            </Link>
            <div>
              <h3>{story.title}</h3>
              <p>{story.excerpt}</p>
              <Link href={`/stories/${story.slug}`} className="text-link">
                Read story <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </article>
        </section>
      )}

      <section className="join-strip" aria-labelledby="join-title">
        <LeafFlowField tone="ink" density={0.7} />
        <h2 id="join-title">Start something with us.</h2>
        <p>
          Planning a school session, a campaign or a collaboration? Write to us
          and the team will reply.
        </p>
        <Link href="/contact" className="dark-button">
          Contact YGE <ArrowRight aria-hidden="true" />
        </Link>
        <CampaignStamp light />
      </section>
    </div>
  );
}
