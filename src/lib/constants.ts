import type { Classificacao } from "./types";

export const STORAGE_KEY = "ppggo-painel-v1";

export const PONTOS_QUALIS: Record<Classificacao, number> = {
  A1: 100,
  A2: 85,
  A3: 70,
  A4: 55,
  B1: 40,
  B2: 30,
  B3: 20,
  B4: 10,
  C: 5,
  TA1: 100,
  TA2: 80,
  TA3: 60,
  TA4: 40,
};

export const JANELAS = ["2024-2028", "2019-2023", "2014-2018"] as const;

export const LINHAS_PADRAO = [
  "Gestão e Tecnologia",
  "Inovação e Sustentabilidade",
  "Estratégia e Pessoas",
];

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
