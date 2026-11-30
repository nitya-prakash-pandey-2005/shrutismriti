// Night (default) and Day themes: CSS variable sets in styles/tokens.css, chosen with <html data-theme>.
// The choice is a per-device convenience; if storage is blocked, the default is used.
export const THEMES = ["night", "day"];
const KEY = "shrutismriti.theme";

export function getTheme() {
  try { const t = localStorage.getItem(KEY); return THEMES.includes(t) ? t : "night"; } catch { return "night"; }
}

export function setTheme(id) {
  document.documentElement.setAttribute("data-theme", id);
  syncThemeColor(id);
  try { localStorage.setItem(KEY, id); } catch { /* storage blocked */ }
}

export function applySavedTheme() {
  const t = getTheme();
  document.documentElement.setAttribute("data-theme", t);
  syncThemeColor(t);
}

// the browser bar matches the page background of the chosen theme
function syncThemeColor(id) {
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute("content", id === "day" ? "#f7f5f0" : "#0f1413");
}
