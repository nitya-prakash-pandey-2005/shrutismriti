// Shared UI kit: the small building blocks every screen and step is made from.
// Icons: lucide-react only, rendered through <Icon as={Ear} size="m" /> so every icon shares one stroke (1.75, set globally
// in tokens.css) and one of four sizes (s 18, m 22, l 28, xl 40, all tokens). Icons are decorative (aria-hidden) unless
// they are the only content of a control: then pass label="..." (the control still needs its own accessible name if it
// has no text). Components take icons as props: icon={Mic} (a component). All styles live in styles/app.css.
import { isValidElement, useEffect, useRef, useState } from "react";
import { CircleHelp, ChevronDown, Info, TriangleAlert, Copy, Check, Inbox } from "lucide-react";

const cx = (...a) => a.filter(Boolean).join(" ");

/**
 * The one icon helper. as = a lucide component. size: "s" (18px: inline with small text, chips, badges, hints) |
 * "m" (22px: buttons, nav, list rows, form labels, info rows) | "l" (28px: inside small IconTiles and BigAction) |
 * "xl" (40px: hero and empty-state feature icons, and large IconTiles). label makes it an image with that name; without it the icon is aria-hidden.
 */
export function Icon({ as: Glyph, size = "m", label, className, ...rest }) {
  if (!Glyph) return null;
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" };
  return <Glyph className={cx("ico", `ico-${size}`, className)} {...a11y} {...rest} />;
}

/** Render a kit icon prop (a component, or an already-built element). */
function Ico({ icon, size = "m", className }) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  return <Icon as={icon} size={size} className={className} />;
}

/** Rounded square icon tile. size: "sm" (48px) | "lg" (64px). tone: accent | haldi | ok | warn | alert | muted. */
export function IconTile({ icon, tone = "accent", size = "sm", className }) {
  return (
    <span className={cx("itile", size, `tone-${tone}`, className)} aria-hidden="true">
      <Ico icon={icon} size={size === "lg" ? "xl" : "l"} />
    </span>
  );
}

/** Page container with the header (icon tile + h1 + optional one-line hint + optional "?" info). */
export function Screen({ icon, tone = "accent", title, hint, info, infoLabel, narrow = false, className, children, actions }) {
  return (
    <section className={cx("screen", narrow && "narrow", className)}>
      {(title || icon) && (
        <header className="screen-head">
          {icon && <IconTile icon={icon} tone={tone} />}
          <div className="screen-titles">
            {title && <h1 className="screen-title">{title}</h1>}
            {hint && <p className="screen-hint">{hint}</p>}
          </div>
          {actions && <div className="screen-actions">{actions}</div>}
        </header>
      )}
      {info && <InfoDisclosure label={infoLabel}>{info}</InfoDisclosure>}
      {children}
    </section>
  );
}

/**
 * The one big obvious action. Renders a real <button> (or an <a> when href is given) with class "btn big".
 * variant: "primary" (default) | "ghost" | "quiet". sub = optional second line, max 5 words.
 * Careful: scripts match button text, so do not add a sub to a button whose text must be exact (for example "Next").
 */
export function BigAction({ icon, label, sub, variant = "primary", className, children, href, type = "button", ...rest }) {
  const cls = cx("btn big", variant, className);
  const body = (
    <>
      {icon && <Ico icon={icon} size="l" className="big-ico" />}
      <span className="big-text">
        <span className="big-label">{label ?? children}</span>
        {sub ? <span className="sub">{sub}</span> : null}
      </span>
    </>
  );
  if (href) return <a className={cls} href={href} {...rest}>{body}</a>;
  return <button type={type} className={cls} {...rest}>{body}</button>;
}

/** Big number with an icon tile and a 1 to 3 word label. */
export function Stat({ icon, value, label, tone = "accent" }) {
  return (
    <div className="stat">
      {icon && <IconTile icon={icon} tone={tone} />}
      <div className="stat-body">
        <b className="stat-v">{value}</b>
        <span className="stat-l">{label}</span>
      </div>
    </div>
  );
}

/**
 * Progress shown as a picture. value = the current position (1-based), total = how many.
 * variant "bar" (default): a row of segments + text "Label 3/12". variant "ring": a circle with "3/12" inside.
 * done (optional) = how many are finished (default value - 1).
 */
export function StepProgress({ value, total, label, variant = "bar", done, className }) {
  const d = done ?? Math.max(0, value - 1);
  const text = `${label ? `${label} ` : ""}${value}/${total}`;
  if (variant === "ring") {
    const r = 22, c = 2 * Math.PI * r;
    return (
      <div className={cx("stepprog ring", className)} role="img" aria-label={text}>
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r={r} fill="none" stroke="var(--line-2)" strokeWidth="5" />
          <circle cx="28" cy="28" r={r} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - d / total)} />
        </svg>
        <span>{value}/{total}</span>
      </div>
    );
  }
  return (
    <div className={cx("stepprog", className)} role="img" aria-label={text}>
      <span className="bars" aria-hidden="true" style={{ "--n": total }}>
        {Array.from({ length: total }, (_, i) => <i key={i} className={i < d ? "on" : i === d ? "now" : ""} />)}
      </span>
      <span className="stepprog-t">{text}</span>
    </div>
  );
}

/** A row of dots: the first `on` are filled (accent), the one at index `now` is haldi. */
export function Dots({ total, on = 0, now = null, label, className }) {
  return (
    <span className={cx("dots", className)} role="img" aria-label={label || `${on} of ${total}`}>
      {Array.from({ length: total }, (_, i) => <i key={i} className={i === now ? "now" : i < on ? "on" : ""} />)}
    </span>
  );
}

/** The "?" row: a long or safety-bearing explanation behind one tap. Never deletes the text. */
export function InfoDisclosure({ label = "Why?", children, className, open }) {
  return (
    <details className={cx("info", className)} open={open}>
      <summary>
        <Icon as={CircleHelp} size="m" className="info-ico" />
        <span>{label}</span>
        <Icon as={ChevronDown} size="m" className="info-chev" />
      </summary>
      <div className="info-body">{children}</div>
    </details>
  );
}

/** One-line notice with an icon. tone: "info" (default) | "warn". Also matches the legacy .stepnote / .warnnote look. */
export function Notice({ icon, tone = "info", children, className, role }) {
  const Glyph = icon || (tone === "warn" ? TriangleAlert : Info);
  return (
    <p className={cx("notice", `tone-${tone}`, tone === "warn" ? "warnnote" : "stepnote", className)} role={role}>
      <Ico icon={Glyph} size="m" className="notice-ico" />
      <span>{children}</span>
    </p>
  );
}

/** Labelled form control. Give the control inside the same id as htmlFor. hint is short and neutral; error is also a status. */
export function Field({ icon, label, htmlFor, hint, error, children, className }) {
  return (
    <div className={cx("field", className)}>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {icon && <Ico icon={icon} size="m" />}
          <span>{label}</span>
        </label>
      )}
      {children}
      {(hint || error) && <p className={cx("hint", error && "bad")} role="status">{error || hint}</p>}
    </div>
  );
}

/**
 * Card row: leading icon tile (icon + tone) or colour bar (bar: "green"|"amber"|"red"), main text, trailing actions.
 * Renders a <div>, or a button/anchor when onClick/href is given.
 */
export function ListRow({ icon, tone = "accent", bar, title, meta, trailing, onClick, href, className, children }) {
  const inner = (
    <>
      {bar && <span className={cx("lr-bar", `sw ${bar}`)} aria-hidden="true" />}
      {icon && <IconTile icon={icon} tone={tone} />}
      <span className="lr-main">
        <span className="lr-title">{title}</span>
        {meta && <span className="meta">{meta}</span>}
        {children}
      </span>
      {trailing && <span className="lr-trail">{trailing}</span>}
    </>
  );
  if (href) return <a className={cx("listrow", "link", className)} href={href}>{inner}</a>;
  if (onClick) return <button type="button" className={cx("listrow", "link", className)} onClick={onClick}>{inner}</button>;
  return <div className={cx("listrow", className)}>{inner}</div>;
}

/** Read-only link field with a Copy button that flips to "Copied" for 2 seconds. */
export function LinkBox({ value, label = "Link" }) {
  const [copied, setCopied] = useState(false);
  const t = useRef(null);
  useEffect(() => () => clearTimeout(t.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); } catch { /* clipboard blocked: the field stays selectable */ }
    setCopied(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="linkbox">
      <input readOnly value={value} aria-label={label} onFocus={(e) => e.target.select()} dir="ltr" />
      <button type="button" className={cx("btn quiet", copied && "copied")} onClick={copy}>
        <Icon as={copied ? Check : Copy} size="m" />
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

/** Spinner with an optional short label. */
export function Loading({ label = "Loading", className }) {
  return (
    <div className={cx("loading", className)} role="status">
      <span className="spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/** Dashed empty state: icon, one line, one BigAction (pass action={<BigAction .../>}). */
export function Empty({ icon = Inbox, title, action, children, className }) {
  return (
    <div className={cx("empty", className)}>
      <IconTile icon={icon} tone="muted" size="lg" />
      {title && <p className="empty-title">{title}</p>}
      {children}
      {action}
    </div>
  );
}

/** Sticky action row above the bottom nav on phones; static on desktop; hidden in print. */
export function ActionBar({ children, hint, className }) {
  return (
    <div className={cx("actionbar noprint", className)}>
      {hint && <p className="ab-hint" role="status">{hint}</p>}
      <div className="ab-row">{children}</div>
    </div>
  );
}

/**
 * Segmented choice group. options: [{ value, label, icon?, sub? }]. cols = number of columns,
 * stack = one per row on phones. Every option is a real <button aria-pressed>.
 */
export function Seg({ value, onChange, options, cols, stack = false, label, className }) {
  return (
    <div className={cx("seg", stack && "stack", className)} role="group" aria-label={label} style={cols ? { "--seg-cols": cols } : undefined}>
      {options.map((o) => (
        <button type="button" key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.icon && <Ico icon={o.icon} size="m" />}
          <span className="seg-t">{o.label}</span>
          {o.sub && <small>{o.sub}</small>}
        </button>
      ))}
    </div>
  );
}

/** Switch (role=switch). hideLabel keeps the label for screen readers and shows only the icon + track. */
export function Switch({ checked, onChange, icon, label, hideLabel = false, className, ...rest }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={hideLabel ? label : undefined} className={cx("switch", className)} onClick={() => onChange?.(!checked)} {...rest}>
      {icon && <Ico icon={icon} size="m" className="sw-ico" />}
      <span className="track" aria-hidden="true" />
      {!hideLabel && <span className="sw-label">{label}</span>}
    </button>
  );
}

/** Small status chip. tone: ok | warn | alert | accent | haldi | muted (result colours only for results). */
export function Chip({ icon, tone = "muted", children, className }) {
  return (
    <span className={cx("pchip", `tone-${tone}`, className)}>
      {icon && <Ico icon={icon} size="s" />}
      {children}
    </span>
  );
}
