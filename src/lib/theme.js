// Night (default) and Day themes: CSS variable sets in styles/tokens.css, chosen with <html data-theme>.
// The choice is a per-device convenience; if storage is blocked, the default is used.
export const THEMES = ["night", "day"];
const KEY = "shrutismriti.theme";

export function getTheme() {
  try { const t = localStorage.getItem(KEY); return THEMES.includes(t) ? t : "night"; } catch { return "night"; }
}

export function setTheme(id) {
  document.documentElement.setAttribute("data-theme", id);
  try { localStorage.setItem(KEY, id); } catch { /* storage blocked */ }
}

export function applySavedTheme() {
  document.documentElement.setAttribute("data-theme", getTheme());
}
