import { YGELogoArt } from "./YGELogoArt";

/**
 * First-load brand reveal: the sprout grows, the mark rises, then the panel
 * wipes up into the page. Pure CSS, so it clears itself even without
 * JavaScript; the inline script only skips it on later page loads in the same
 * browser session. Never shown under reduced motion.
 */
export function BrandReveal({ nonce }: { nonce?: string }) {
  return (
    <>
      <script
        nonce={nonce}
        // Static, repository-owned snippet: marks the reveal as seen for this session.
        dangerouslySetInnerHTML={{
          __html:
            "try{var s=window.sessionStorage;if(s.getItem('yge-reveal')){document.documentElement.dataset.reveal='seen'}else{s.setItem('yge-reveal','1')}}catch(e){}",
        }}
      />
      <div className="brand-reveal" aria-hidden="true">
        <div className="brand-reveal-mark">
          <YGELogoArt falling={false} />
        </div>
      </div>
    </>
  );
}
