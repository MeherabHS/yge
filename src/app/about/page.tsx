"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Eye,
  Leaf,
  Megaphone,
  ShieldCheck,
  Users,
  Waves,
} from "lucide-react";
import { siteConfig } from "@/content/site";
import { media } from "@/content/media";
import {
  aboutMissionStatement,
  aboutValues,
  aboutVisionStatement,
  verifiedAboutThemes,
  verifiedAboutTimeline,
  type AboutTheme,
  type AboutValue,
} from "@/content/about";
import {
  CampaignStamp,
  DeltaCollage,
  HalftonePattern,
  HandDrawnArrow,
  PaperTexture,
  RiverContour,
  TapeStrip,
  TornPaperEdge,
} from "@/components/editorial/EditorialPrimitives";
import LeafFlowField from "@/components/sections/LeafFlowField";

const valueIcons = {
  book: BookOpen,
  people: Users,
  camera: Camera,
  megaphone: Megaphone,
  leaf: Leaf,
};
const themeIcons = {
  awareness: Eye,
  crisis: Waves,
  action: Megaphone,
  future: Leaf,
};

function ThemeRow({ theme }: { theme: AboutTheme }) {
  const Icon = themeIcons[theme.icon];
  return (
    <article className={`about-theme-row theme-${theme.color}`}>
      <h3>{theme.title}</h3>
      <p>{theme.summary}</p>
      <Icon aria-hidden="true" />
    </article>
  );
}

function ValueRow({ value }: { value: AboutValue }) {
  const Icon = valueIcons[value.illustration];
  return (
    <article className={`about-value-row value-${value.color}`}>
      <div>
        <h3>{value.title}</h3>
        <p>{value.description}</p>
      </div>
      <span className="about-value-illustration" aria-hidden="true">
        <Icon />
      </span>
    </article>
  );
}

function TimelineRiver() {
  return (
    <section
      className="about-timeline paper-surface"
      aria-labelledby="journey-title"
    >
      <div className="about-shell">
        <h2 className="about-section-title" id="journey-title">
          YGE since 2024
        </h2>
        <div className="timeline-route" aria-hidden="true">
          <svg viewBox="0 0 1000 70" preserveAspectRatio="none">
            <path d="M0 38C88 8 151 53 236 31S390 51 476 28 635 57 718 30 885 48 1000 18" />
          </svg>
        </div>
        <div className="timeline-items">
          {verifiedAboutTimeline.map((item, index) => (
            <article key={`${item.period}-${item.title}`}>
              <span className="timeline-node" aria-hidden="true">
                <i />
              </span>
              <small>{item.period}</small>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {index === 0 && (
                <Leaf
                  className="timeline-motif timeline-leaf"
                  aria-hidden="true"
                />
              )}
              {index === verifiedAboutTimeline.length - 1 && (
                <svg
                  className="timeline-motif timeline-boat"
                  viewBox="0 0 70 35"
                  aria-hidden="true"
                >
                  <path d="M4 25h61l-9 7H13zM35 24V3l20 18M35 4L17 21" />
                </svg>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="about-reference-page">
      <section
        className="about-reference-hero leaf-flow-host"
        aria-labelledby="about-title"
      >
        <PaperTexture />
        <RiverContour />
        <div className="about-shell about-hero-grid">
          <div className="about-hero-copy">
            <motion.h1
              id="about-title"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
            >
              <span>
                Awareness
                <br />
                starts it.
              </span>
              <em>
                Action makes
                <br />
                it real.
              </em>
            </motion.h1>
            <div className="about-hero-intro">
              <p>{siteConfig.description}</p>
              <CampaignStamp dark />
            </div>
          </div>
          <motion.div
            className="about-hero-art"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <DeltaCollage src={media.aboutDeltaCropped} />
          </motion.div>
        </div>
        <TornPaperEdge />
        <LeafFlowField tone="forest" className="is-behind" />
      </section>

      <section className="about-purpose" aria-label="Mission, vision and motto">
        <RiverContour className="purpose-contours" />
        <div className="about-shell purpose-grid">
          <div className="purpose-mission">
            <h2 className="purpose-title">
              Mission
              <br />
              for the
              <br />
              Earth
            </h2>
            <p className="purpose-statement">{aboutMissionStatement}</p>
          </div>
          <aside className="purpose-vision">
            <PaperTexture />
            <h2 className="purpose-vision-title">
              Our vision: youth building an environmentally just future
            </h2>
            <p className="purpose-statement">{aboutVisionStatement}</p>
          </aside>
          <div className="purpose-motto">
            <HandDrawnArrow />
            <strong>Transforming awareness into action</strong>
          </div>
        </div>
        <TornPaperEdge />
      </section>

      <section
        className="about-approach paper-surface"
        aria-labelledby="approach-title"
      >
        <PaperTexture />
        <div className="about-shell">
          <header className="about-approach-heading">
            <h2 id="approach-title">How we turn awareness into action</h2>
          </header>
          <div className="about-theme-list">
            {verifiedAboutThemes.map((theme) => (
              <ThemeRow key={theme.number} theme={theme} />
            ))}
          </div>
        </div>
      </section>

      <section className="about-story" aria-labelledby="story-title">
        <HalftonePattern />
        <div className="about-shell about-story-grid">
          <div className="about-story-copy">
            <h2 id="story-title">How YGE started.</h2>
            <p>
              Youth for a Green Earth was established in Bangladesh in 2024 to
              help young people move from environmental knowledge to practical
              action.
            </p>
            <p>
              Its work brings together climate education, youth advocacy,
              creative media, publications, campus initiatives and community
              campaigns.
            </p>
            <p className="story-highlight">
              Awareness starts it. Action makes it real.
            </p>
          </div>
          <div
            className="story-collage"
            role="img"
            aria-label="Campaign notes and a Bangladesh river landscape"
          >
            <div className="story-note-main">
              <TapeStrip />
              <p>
                We don&apos;t wait
                <br />
                for change.
                <br />
                We <em>create</em> it.
              </p>
              <span aria-hidden="true" />
            </div>
            <div className="story-river-art" aria-hidden="true">
              <Image
                src={media.aboutDeltaCropped}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 45vw"
              />
            </div>
            <div className="story-note-side">
              <CampaignStamp dark />
              <p>One idea, one conversation and one project at a time.</p>
            </div>
          </div>
        </div>
        <TornPaperEdge />
      </section>

      <TimelineRiver />

      <section
        className="about-values paper-surface"
        aria-labelledby="values-title"
      >
        <div className="about-shell">
          <h2 className="about-section-title" id="values-title">
            What we stand for
          </h2>
          <div>
            {aboutValues.map((value) => (
              <ValueRow key={value.number} value={value} />
            ))}
          </div>
        </div>
      </section>

      <section
        className="about-commitments"
        aria-label="Safeguarding and transparency commitments"
      >
        <div className="about-shell about-commitments-grid">
          <article>
            <ShieldCheck aria-hidden="true" />
            <div>
              <h2>Keeping participants safe</h2>
              <p>
                Many people in YGE programmes are children and young people. We
                put their safety and wellbeing first.
              </p>
              <Link href="/safeguarding">
                Read the safeguarding draft <ArrowRight />
              </Link>
            </div>
          </article>
          <article>
            <Eye aria-hidden="true" />
            <div>
              <h2>How we handle your data</h2>
              <p>
                Our privacy page says what this website collects and how to send
                us a question, a correction or a request.
              </p>
              <Link href="/privacy">
                Read the privacy draft <ArrowRight />
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section
        className="about-build-cta leaf-flow-host"
        aria-labelledby="build-title"
      >
        <TornPaperEdge position="top" />
        <div className="about-shell about-build-inner">
          <h2 id="build-title">Build with us.</h2>
          <p>
            Students, teachers, artists and schools all work with YGE. Tell us
            what you want to do and we will find a way in.
          </p>
          <Link href="/contact" className="dark-button">
            Contact YGE <ArrowRight />
          </Link>
          <CampaignStamp dark />
        </div>
        <LeafFlowField tone="ink" density={0.7} className="is-behind" />
      </section>
    </div>
  );
}
