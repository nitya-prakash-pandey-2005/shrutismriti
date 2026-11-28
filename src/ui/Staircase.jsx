// The hearing test drawing itself: each triplet's signal-to-noise level, right (filled) or wrong (open),
// the referral line (-5.6 dB) and, when finished, the speech reception threshold.
import { DIN_CUTOFF, DIN_TRIALS } from "../core/din.js";

const W = 640, H = 240, L = 44, R = 12, T = 14, B = 30;
const MAXDB = 10, MINDB = -24;
const y = (db) => T + ((MAXDB - db) * (H - T - B)) / (MAXDB - MINDB);

export default function Staircase({ history = [], current = null, srt = null, trials = DIN_TRIALS }) {
  const x = (i) => L + (i * (W - L - R)) / (trials - 1);
  const pts = history.map((h, i) => [x(i), y(h.snr)]);
  const ticks = [10, 0, -10, -20];
  return (
    <figure className="stair">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Hearing test: ${history.length} of ${trials} rounds done`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line-2)" />
            <text x={L - 8} y={y(t) + 5} textAnchor="end" fontSize="13" fill="var(--ink-3)">{t > 0 ? `+${t}` : t}</text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(DIN_CUTOFF)} y2={y(DIN_CUTOFF)} stroke="var(--alert)" strokeDasharray="6 5" strokeWidth="1.5" />
        <text x={W - R} y={y(DIN_CUTOFF) - 6} textAnchor="end" fontSize="12" fill="var(--alert)">refer above {DIN_CUTOFF} dB</text>
        {srt != null && (
          <>
            <line x1={x(4)} x2={W - R} y1={y(srt)} y2={y(srt)} stroke="var(--indigo)" strokeWidth="3" />
            <text x={x(4)} y={y(srt) + 20} fontSize="13" fontWeight="700" fill="var(--indigo)">threshold {srt.toFixed(1)} dB</text>
          </>
        )}
        {pts.length > 1 && <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="var(--indigo)" strokeWidth="2" strokeLinejoin="round" />}
        {history.map((h, i) => (
          <circle key={i} cx={x(i)} cy={y(h.snr)} r="6" fill={h.correct ? "var(--indigo)" : "var(--surface-solid)"} stroke="var(--indigo)" strokeWidth="2" />
        ))}
        {current != null && history.length < trials && (
          <circle cx={x(history.length)} cy={y(current)} r="9" fill="none" stroke="var(--focus)" strokeWidth="3">
            <animate attributeName="r" values="7;11;7" dur="1.2s" repeatCount="indefinite" />
          </circle>
        )}
        <text x={L} y={H - 8} fontSize="12" fill="var(--ink-3)">round 1</text>
        <text x={W - R} y={H - 8} textAnchor="end" fontSize="12" fill="var(--ink-3)">round {trials}</text>
      </svg>
      <figcaption className="legend">
        <span>Filled: all three numbers right. Open: missed. Lower is better hearing.</span>
        <span>{history.length} / {trials}</span>
      </figcaption>
    </figure>
  );
}
