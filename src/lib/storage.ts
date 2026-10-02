import { STORAGE_KEY } from "./constants";
import { importWorkbook } from "./import-export";
import { createSeed } from "./seed";
import type { AppState } from "./types";

export async function loadState(): Promise<AppState> {
  const fallback = createSeed();
  if (typeof window === "undefined") return fallback;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed?.docentes && parsed?.config) return parsed;
    }
  } catch {
    // ignora dados inválidos do localStorage e tenta fallback de arquivo estático
  }

  try {
    const res = await fetch("/data/painel.xlsx");
    if (!res.ok) return fallback;
    const buffer = await res.arrayBuffer();
    return importWorkbook(buffer, fallback);
  } catch {
    return fallback;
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
