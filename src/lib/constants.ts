import type { Classificacao } from "./types";

export const STORAGE_KEY = "ppggo-painel-v2";

// Pontos oficiais da Ficha Área 27 (artigo MB 8/B 4/R 2/F 1; PTT TA1 8/TA2 4/TA3 2/TA4 0),
// reescalados para 0-100 apenas para visualização interna.
export const PONTOS_QUALIS: Record<Classificacao, number> = {
  MB: 100,
  B: 50,
  R: 25,
  F: 12.5,
  TA1: 100,
  TA2: 50,
  TA3: 25,
  TA4: 0,
};

export const JANELAS = ["2024-2028", "2019-2023", "2014-2018"] as const;

export const LINHAS_PADRAO = ["Gestão Empresarial", "Gestão Pública"];

export function clamp(n: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, n));
}

export function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatBRL(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function media(nums: number[]) {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}
