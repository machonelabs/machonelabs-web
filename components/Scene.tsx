/** Animated misty-mountain scene that sits behind the whole page. CSS/SVG only; Motion.tsx feeds parallax variables. */
const far =
  "M0 170 L140 110 L300 150 L470 70 L640 140 L800 95 L980 160 L1150 80 L1300 135 L1440 170 L1580 110 L1740 150 L1910 70 L2080 140 L2240 95 L2420 160 L2590 80 L2740 135 L2880 170 V300 H0Z";
const mid =
  "M0 200 L180 130 L360 180 L560 100 L740 170 L930 120 L1120 190 L1300 120 L1440 200 L1620 130 L1800 180 L2000 100 L2180 170 L2370 120 L2560 190 L2740 120 L2880 200 V300 H0Z";
const near =
  "M0 150 L220 80 L420 130 L640 60 L860 130 L1060 90 L1260 150 L1440 150 L1660 80 L1860 130 L2080 60 L2300 130 L2500 90 L2700 150 L2880 150 V260 H0Z";

export function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-sun" />
      <div className="stars" />
      <div className="layer layer-far">
        <div className="ridge ridge-far">
          <svg viewBox="0 0 2880 300" preserveAspectRatio="none">
            <path d={far} fill="#8B95A2" opacity="0.6" />
          </svg>
        </div>
      </div>
      <div className="layer layer-mid">
        <div className="ridge ridge-mid">
          <svg viewBox="0 0 2880 300" preserveAspectRatio="none">
            <path d={mid} fill="#5A626E" opacity="0.85" />
          </svg>
        </div>
        <div className="fog fog-1" />
      </div>
      <div className="contrail" />
      <div className="layer layer-near">
        <div className="ridge ridge-near">
          <svg viewBox="0 0 2880 260" preserveAspectRatio="none">
            <path d={near} fill="#2A2F37" />
          </svg>
        </div>
        <div className="fog fog-2" />
      </div>
    </div>
  );
}
