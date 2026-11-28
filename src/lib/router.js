// Tiny hash router: #/path/parts?query
import { useEffect, useState } from "react";

/** Parse "#/path/parts?query". A broken escape (a truncated WhatsApp link) never throws. */
export function parseHash(hash) {
  const raw = String(hash || "").replace(/^#/, "");
  let h;
  try { h = decodeURI(raw); } catch { h = raw; }
  h = h || "/";
  const [path, qs] = h.split("?");
  let query = {};
  try { query = Object.fromEntries(new URLSearchParams(qs || "")); } catch { query = {}; }
  return { path, parts: path.split("/").filter(Boolean), query };
}

const parse = () => parseHash(window.location.hash);

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

export const go = (to) => { window.location.hash = to; };
