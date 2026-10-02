import { STORAGE_KEY } from "./constants";
import { createSeed } from "./seed";
import type { AppState } from "./types";

export function loadState(): AppState {
  if (typeof window === "undefined") return createSeed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeed();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.docentes || !parsed?.config) return createSeed();
    return parsed;
  } catch {
    return createSeed();
  }
}

export function saveState(state: AppState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState(): AppState {
  const seed = createSeed();
  saveState(seed);
  return seed;
}
