// Finished checks live only on this device (IndexedDB, with a localStorage fallback). No server ever stores them.
const DB = "shrutismriti";
const STORE = "checks";
const LS = "shrutismriti.checks";

function open() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error("no indexedDB"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(out?.result ?? out);
    t.onerror = () => reject(t.error);
  });
}

const lsAll = () => { try { return JSON.parse(localStorage.getItem(LS)) || []; } catch { return []; } };

export const personKey = (p) => `${(p?.name || "").trim().toLowerCase()}|${p?.gender || ""}`;

export async function saveCheck(check) {
  try { await tx("readwrite", (s) => s.put(check)); }
  catch { const all = lsAll().filter((c) => c.id !== check.id); all.push(check); try { localStorage.setItem(LS, JSON.stringify(all)); } catch { /* full */ } }
}

export async function listChecks() {
  let all;
  try { all = await tx("readonly", (s) => s.getAll()); } catch { all = lsAll(); }
  return (all || []).sort((a, b) => (b.finishedAt || "").localeCompare(a.finishedAt || ""));
}

export async function getCheck(id) {
  try { return (await tx("readonly", (s) => s.get(id))) || null; } catch { return lsAll().find((c) => c.id === id) || null; }
}

/** The most recent earlier check of the same person, for the trend and the "drop from last" rule. */
export async function lastCheckFor(person, exceptId) {
  const key = personKey(person);
  return (await listChecks()).find((c) => personKey(c.person) === key && c.id !== exceptId) || null;
}

/** The latest check of each person, newest first (checks must already be sorted newest first). */
export function latestByPerson(checks) {
  const seen = new Set();
  return checks.filter((c) => { const k = personKey(c.person); if (seen.has(k)) return false; seen.add(k); return true; });
}

/** Merge fields into a saved check, for example a follow-up marked done. */
export async function updateCheck(id, patch) {
  const c = await getCheck(id);
  if (!c) return null;
  const next = { ...c, ...patch };
  await saveCheck(next);
  return next;
}
