/**
 * GlassFilters — the optical engine for the "liquid glass" look.
 *
 * Rendered once (hidden) and referenced by GlassNote via url(#id).
 *
 *  - #liquid-refract : feTurbulence + feDisplacementMap produce genuine
 *    wavy optical distortion (not a blur) on whatever the filter is
 *    applied to. This is what makes content look like it's suspended
 *    inside a thick, gently rippling glass blob.
 *
 *  - #chromatic-edge : splits R/G/B and offsets them slightly, then
 *    confines the colour fringing to the rim via a displacement pass —
 *    the prism-edge effect on the pane border.
 *
 *  - #engrave : an inner-shadow + highlight bevel that makes text read
 *    as etched/pressed INTO the glass surface rather than printed on it.
 *
 * Animated turbulence gives the slow "liquid" shimmer. Kept low-frequency
 * and slow so it feels premium, never seasick.
 */
export default function GlassFilters() {
  return (
    <svg
      aria-hidden
      width="0"
      height="0"
      style={{ position: "absolute", pointerEvents: "none" }}
    >
      <defs>
        {/* ---- Liquid refraction ---- */}
        <filter
          id="liquid-refract"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.014"
            numOctaves={2}
            seed={7}
            result="noise"
          >
            <animate
              attributeName="baseFrequency"
              dur="18s"
              values="0.008 0.014; 0.012 0.010; 0.008 0.014"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feGaussianBlur in="noise" stdDeviation="1.2" result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale={26}
            xChannelSelector="R"
            yChannelSelector="G"
            result="displaced"
          />
          {/* Subtle internal frost so the blob has body. */}
          <feGaussianBlur in="displaced" stdDeviation="0.4" />
        </filter>

        {/* ---- Chromatic prism edge ---- */}
        <filter
          id="chromatic-edge"
          x="-15%"
          y="-15%"
          width="130%"
          height="130%"
        >
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="r"
          />
          <feOffset in="r" dx="-1.4" dy="0" result="rO" />
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="g"
          />
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="b"
          />
          <feOffset in="b" dx="1.4" dy="0" result="bO" />
          <feBlend in="rO" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="bO" mode="screen" />
        </filter>

        {/* ---- Engraved text bevel ---- */}
        <filter id="engrave" x="-30%" y="-30%" width="160%" height="160%">
          {/* Dark inner shadow pressed down-right. */}
          <feOffset in="SourceAlpha" dx="0.6" dy="0.8" result="lo" />
          <feGaussianBlur in="lo" stdDeviation="0.5" result="lob" />
          <feComposite
            in="lob"
            in2="SourceAlpha"
            operator="arithmetic"
            k2="-1"
            k3="1"
            result="lowlight"
          />
          {/* Light highlight pressed up-left (the etched lip). */}
          <feOffset in="SourceAlpha" dx="-0.6" dy="-0.8" result="hi" />
          <feGaussianBlur in="hi" stdDeviation="0.5" result="hib" />
          <feComposite
            in="hib"
            in2="SourceAlpha"
            operator="arithmetic"
            k2="-1"
            k3="1"
            result="highlight"
          />
          <feFlood floodColor="rgba(255,255,255,0.55)" result="hc" />
          <feComposite in="hc" in2="highlight" operator="in" result="hl" />
          <feFlood floodColor="rgba(0,0,0,0.55)" result="lc" />
          <feComposite in="lc" in2="lowlight" operator="in" result="ll" />
          <feMerge>
            <feMergeNode in="ll" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="hl" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}
