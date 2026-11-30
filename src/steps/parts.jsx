// Small layout helpers shared by the check steps. Styles live in styles/steps.css.
import { IconTile } from "../ui/kit.jsx";

/** The big icon tile that opens a step, then the step's content (usually the spoken prompt). */
export function StepHead({ icon, tone = "accent", children, className = "" }) {
  return (
    <div className={`stephead ${className}`.trim()}>
      <IconTile icon={icon} tone={tone} size="lg" />
      <div className="stephead-main">{children}</div>
    </div>
  );
}

/** Row of primary + secondary actions: stacked on phones, side by side on laptops. */
export function StepActions({ children, className = "" }) {
  return <div className={`stepactions ${className}`.trim()}>{children}</div>;
}
