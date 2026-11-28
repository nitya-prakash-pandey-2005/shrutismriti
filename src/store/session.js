// The check in progress. Kept in sessionStorage so a reload resumes where it stopped.
import { useSyncExternalStore } from "react";

const KEY = "shrutismriti.session";
const listeners = new Set();
let cache;

function read() {
  if (cache !== undefined) return cache;
  try { cache = JSON.parse(sessionStorage.getItem(KEY)) || null; } catch { cache = null; }
  return cache;
}

function write(s) {
  cache = s;
  try { s ? sessionStorage.setItem(KEY, JSON.stringify(s)) : sessionStorage.removeItem(KEY); } catch { /* storage full or blocked */ }
  listeners.forEach((l) => l());
}

export const getSession = read;
export const setSession = (s) => write(s);
export const clearSession = () => write(null);

/** Merge answers into the current session. */
export function answer(patch) {
  const s = read();
  if (!s) return;
  write({ ...s, answers: { ...s.answers, ...patch } });
}

export function setStep(step) {
  const s = read();
  if (s) write({ ...s, step });
}

export function newSession({ person, lang, mode = "asha", voice = "speech", wordList = "main", antiphasic = false, demo = false, voiceAdapt = null }) {
  const s = {
    id: `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    startedAt: new Date().toISOString(),
    person, lang, mode, voice, wordList, antiphasic, demo, voiceAdapt,
    step: 0,
    answers: {},
  };
  write(s);
  return s;
}

export function useSession() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, read, () => null);
}
