"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { calcularAlertas, calcularScore } from "@/lib/scoring";
import { loadState, resetState, saveState } from "@/lib/storage";
import type { AppState } from "@/lib/types";

type Ctx = {
  state: AppState;
  setState: (updater: AppState | ((prev: AppState) => AppState)) => void;
  reset: () => void;
};

const AppDataContext = createContext<Ctx | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setStateInternal] = useState<AppState | null>(null);

  useEffect(() => {
    void (async () => {
      setStateInternal(await loadState());
    })();
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const setState = useCallback((updater: AppState | ((prev: AppState) => AppState)) => {
    setStateInternal((prev) => {
      if (!prev) return prev;
      return typeof updater === "function" ? updater(prev) : updater;
    });
  }, []);

  const reset = useCallback(() => {
    setStateInternal(resetState());
  }, []);

  const value = useMemo(
    () => (state ? { state, setState, reset } : null),
    [state, setState, reset],
  );

  if (!value) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f6f4] text-sm text-[#4d6b5e]">
        Carregando painel estratégico…
      </div>
    );
  }

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData precisa estar dentro de AppDataProvider");
  return ctx;
}

export function useScores() {
  const { state } = useAppData();
  return useMemo(
    () => ({
      score: calcularScore(state),
      alertas: calcularAlertas(state),
    }),
    [state],
  );
}
