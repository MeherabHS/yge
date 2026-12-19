import { LeafFillText } from "@/components/global/LeafFillText";
import LeafFlowField from "@/components/sections/LeafFlowField";

export default function StoriesMasthead() {
  return (
    <section
      className="stories-masthead stories-masthead-video leaf-flow-host"
      aria-labelledby="stories-page-title"
    >
      {/* Decorative background loop: muted, no controls, text sits on top. */}
      <video
        className="stories-masthead-media"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/images/stories/stories-hero-poster.jpg"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source
          src="/videos/stories-hero-mobile.mp4"
          type="video/mp4"
          media="(max-width: 767px)"
        />
        <source src="/videos/stories-hero.mp4" type="video/mp4" />
      </video>
      <span className="stories-masthead-shade" aria-hidden="true" />

      <div className="stories-masthead-copy">
        <LeafFillText
          as="h1"
          id="stories-page-title"
          palette="paper"
          accent="coral"
        >
          Stories of youth{" "}
          <span className="stories-heading-tail" data-leaf-accent>
            <em>in action.</em>
          </span>
        </LeafFillText>
        <span className="stories-title-rule" aria-hidden="true" />
        <p className="stories-deck">
          Field reports, event recaps and campaign stories from YGE teams across
          Bangladesh.
        </p>
      </div>
      <LeafFlowField tone="light" className="is-behind" />
    </section>
  );
}
