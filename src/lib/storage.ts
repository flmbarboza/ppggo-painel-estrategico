import { STORAGE_KEY } from "./constants";
import { createSeed } from "./seed";
import type { AppState } from "./types";

// Base única: todas as páginas leem e escrevem o mesmo estado.
// Ao publicar um lote novo (seed atualizado), as edições já feitas no
// navegador são preservadas por id e os itens novos do seed entram.
function mesclar<T extends { id: string }>(seed: T[], salvo: T[] | undefined): T[] {
  if (!salvo?.length) return seed;
  const porId = new Map(salvo.map((x) => [x.id, x]));
  const base = seed.map((x) => ({ ...x, ...(porId.get(x.id) ?? {}) }));
  const idsSeed = new Set(seed.map((x) => x.id));
  return [...base, ...salvo.filter((x) => !idsSeed.has(x.id))];
}

function lerSalvo(): AppState | null {
  const chaves = [STORAGE_KEY];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("ppggo-painel-") && k !== STORAGE_KEY) chaves.push(k);
  }
  // versão mais recente primeiro
  chaves.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  for (const k of chaves) {
    try {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as AppState;
      if (parsed?.docentes && parsed?.config) return parsed;
    } catch {
      // ignora chave inválida
    }
  }
  return null;
}

export async function loadState(): Promise<AppState> {
  const seed = createSeed();
  if (typeof window === "undefined") return seed;
  const salvo = lerSalvo();
  if (!salvo) return seed;
  return {
    ...seed,
    config: { ...seed.config, ...salvo.config, cenarioDoutorado: salvo.config.cenarioDoutorado },
    docentes: mesclar(seed.docentes, salvo.docentes).map((d) => {
      const s = seed.docentes.find((x) => x.id === d.id);
      // coleta automática nova não é apagada por zero antigo salvo
      return s ? { ...d, hSpell: d.hSpell || s.hSpell, hIndexScopus: d.hIndexScopus || s.hIndexScopus } : d;
    }),
    discentes: mesclar(seed.discentes, salvo.discentes),
    producoes: mesclar(seed.producoes, salvo.producoes).filter((x) => !(salvo.excluidas ?? []).includes(x.id)),
    excluidas: salvo.excluidas ?? [],
    casosImpacto: mesclar(seed.casosImpacto, salvo.casosImpacto),
    projetos: mesclar(seed.projetos, salvo.projetos),
    autoavaliacao: { ...seed.autoavaliacao, ...salvo.autoavaliacao },
  };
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
