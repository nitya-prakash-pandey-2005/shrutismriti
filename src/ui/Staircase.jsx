// The hearing test drawing itself: each triplet's signal-to-noise level, right (filled) or wrong (open),
// the referral line (-5.6 dB) and, when finished, the speech reception threshold.
// The drawing is measured, so on a phone its labels stay readable instead of shrinking with the picture.
import { useEffect, useRef, useState } from "react";
import { DIN_CUTOFF, DIN_TRIALS } from "../core/din.js";

const MAXDB = 10, MINDB = -24;

export default function Staircase({ history = [], current = null, srt = null, trials = DIN_TRIALS }) {
  const box = useRef(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => { const w = Math.round(el.getBoundingClientRect().width); if (w > 0) setW(Math.max(280, Math.min(w, 720))); };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = W < 460;
  const H = narrow ? 210 : 240, L = narrow ? 36 : 44, R = 12, T = 14, B = 30;
  const y = (db) => T + ((MAXDB - db) * (H - T - B)) / (MAXDB - MINDB);
  const x = (i) => L + (i * (W - L - R)) / (trials - 1);
  const pts = history.map((h, i) => [x(i), y(h.snr)]);
  const ticks = [10, 0, -10, -20];
  const fs = 13;
  return (
    <figure className="stair">
      <div ref={box} className="stair-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Hearing test: ${history.length} of ${trials} rounds done`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line-2)" />
            <text x={L - 8} y={y(t) + 5} textAnchor="end" fontSize={fs} fill="var(--ink-3)">{t > 0 ? `+${t}` : t}</text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(DIN_CUTOFF)} y2={y(DIN_CUTOFF)} stroke="var(--alert)" strokeDasharray="6 5" strokeWidth="1.5" />
        <text x={W - R} y={y(DIN_CUTOFF) - 6} textAnchor="end" fontSize={fs} fill="var(--alert)">refer above {DIN_CUTOFF} dB</text>
        {srt != null && (
          <>
            <line x1={x(4)} x2={W - R} y1={y(srt)} y2={y(srt)} stroke="var(--accent)" strokeWidth="3" />
            <text x={x(4)} y={y(srt) + 20} fontSize={fs} fontWeight="700" fill="var(--accent)">threshold {srt.toFixed(1)} dB</text>
          </>
        )}
        {pts.length > 1 && <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />}
        {history.map((h, i) => (
          <circle key={i} cx={x(i)} cy={y(h.snr)} r="6" fill={h.correct ? "var(--accent)" : "var(--surface-solid)"} stroke="var(--accent)" strokeWidth="2" />
        ))}
        {current != null && history.length < trials && (
          <circle className="stair-now" cx={x(history.length)} cy={y(current)} r="9" fill="none" stroke="var(--focus)" strokeWidth="3" />
        )}
        <text x={L} y={H - 8} fontSize={fs} fill="var(--ink-3)">round 1</text>
        <text x={W - R} y={H - 8} textAnchor="end" fontSize={fs} fill="var(--ink-3)">round {trials}</text>
      </svg>
      </div>
      <figcaption className="legend">
        <span>Filled: all three right. Open: missed. Lower is better.</span>
        <span>{history.length} / {trials}</span>
      </figcaption>
    </figure>
  );
}
