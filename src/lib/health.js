// Which optional server features are switched on (each needs a key on the server).
import { useEffect, useState } from "react";

let pending = null;
export function health() {
  pending ??= fetch("/api/health").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return pending;
}

export function useHealth() {
  const [h, setH] = useState(null);
  useEffect(() => { health().then(setH); }, []);
  return h;
}
