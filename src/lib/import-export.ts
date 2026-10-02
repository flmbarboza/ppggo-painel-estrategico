import * as XLSX from "xlsx";
import { uid } from "./constants";
import type { AppState, CategoriaDocente, Classificacao, TipoDiscente, TipoProducao } from "./types";

function sheet(data: Record<string, unknown>[]) {
  return XLSX.utils.json_to_sheet(data);
}

export function exportWorkbook(state: AppState) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    sheet(
      state.docentes.map((d) => ({
        id: d.id,
        nome: d.nome,
        categoria: d.categoria,
        linha: d.linha,
        cargaGraduacaoAno: d.cargaGraduacaoAno,
        horasPpgQuadrienio: d.horasPpgQuadrienio,
        horasSemanaPpg: d.horasSemanaPpg,
        cargaEnsinoPpg: d.cargaEnsinoPpg,
        orientacoesAtivas: d.orientacoesAtivas,
        projetoPci: d.projetoPci,
        hIndexScopus: d.hIndexScopus,
        hSpell: d.hSpell,
        captaRecursosExternos: d.captaRecursosExternos,
        bolsaProdutividade: d.bolsaProdutividade,
        acoesImpacto: d.acoesImpacto,
      })),
    ),
    "Docentes",
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheet(
      state.discentes.map((d) => ({
        id: d.id,
        nome: d.nome,
        tipo: d.tipo,
        linha: d.linha,
        anoIngresso: d.anoIngresso,
        anoDefesa: d.anoDefesa ?? "",
        empregado: d.empregado,
        areaAtuacao: d.areaAtuacao,
        destaque: d.destaque,
        janelaDestaque: d.janelaDestaque ?? "",
        relato: d.relato,
        producaoVinculada: d.producaoVinculada,
        artigos: d.artigos,
        eventos: d.eventos,
        pontosProducao: d.pontosProducao,
      })),
    ),
    "DiscentesEgressos",
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheet(
      state.producoes.map((p) => ({
        id: p.id,
        titulo: p.titulo,
        tipo: p.tipo,
        classificacao: p.classificacao,
        ano: p.ano,
        docenteIds: p.docenteIds.join("|"),
        discenteIds: p.discenteIds.join("|"),
        egressoIds: p.egressoIds.join("|"),
        entreMelhores10: p.entreMelhores10,
      })),
    ),
    "Producoes",
  );
  XLSX.writeFile(wb, `ppggo-painel-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function bool(v: unknown) {
  if (typeof v === "boolean") return v;
  const s = String(v).toLowerCase();
  return s === "true" || s === "1" || s === "sim";
}

export function importWorkbook(file: ArrayBuffer, current: AppState): AppState {
  const wb = XLSX.read(file, { type: "array" });
  const next: AppState = {
    ...current,
    docentes: current.docentes,
    discentes: current.discentes,
    producoes: current.producoes,
  };

  const docentesSheet = wb.Sheets.Docentes;
  if (docentesSheet) {
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(docentesSheet);
    next.docentes = rows.map((r) => ({
      id: String(r.id || uid("dp")),
      nome: String(r.nome || ""),
      categoria: (String(r.categoria || "permanente") as CategoriaDocente),
      linha: String(r.linha || current.config.linhas[0]),
      cargaGraduacaoAno: Number(r.cargaGraduacaoAno || 0),
      horasPpgQuadrienio: Number(r.horasPpgQuadrienio || 0),
      horasSemanaPpg: Number(r.horasSemanaPpg || 0),
      cargaEnsinoPpg: Number(r.cargaEnsinoPpg || 0),
      orientacoesAtivas: Number(r.orientacoesAtivas || 0),
      projetoPci: bool(r.projetoPci),
      hIndexScopus: Number(r.hIndexScopus || 0),
      hSpell: Number(r.hSpell || 0),
      captaRecursosExternos: bool(r.captaRecursosExternos),
      bolsaProdutividade: bool(r.bolsaProdutividade),
      acoesImpacto: bool(r.acoesImpacto),
    }));
  }

  const discSheet = wb.Sheets.DiscentesEgressos;
  if (discSheet) {
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(discSheet);
    next.discentes = rows.map((r) => ({
      id: String(r.id || uid("ds")),
      nome: String(r.nome || ""),
      tipo: String(r.tipo || "mestrado") as TipoDiscente,
      linha: String(r.linha || current.config.linhas[0]),
      anoIngresso: Number(r.anoIngresso || 2024),
      anoDefesa: r.anoDefesa ? Number(r.anoDefesa) : undefined,
      empregado: bool(r.empregado),
      areaAtuacao: String(r.areaAtuacao || ""),
      destaque: bool(r.destaque),
      janelaDestaque: r.janelaDestaque
        ? (String(r.janelaDestaque) as "2024-2028" | "2019-2023" | "2014-2018")
        : undefined,
      relato: String(r.relato || ""),
      producaoVinculada: bool(r.producaoVinculada),
      artigos: Number(r.artigos || 0),
      eventos: Number(r.eventos || 0),
      pontosProducao: Number(r.pontosProducao || 0),
    }));
  }

  const prodSheet = wb.Sheets.Producoes;
  if (prodSheet) {
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(prodSheet);
    next.producoes = rows.map((r) => ({
      id: String(r.id || uid("pr")),
      titulo: String(r.titulo || ""),
      tipo: String(r.tipo || "bibliografica") as TipoProducao,
      classificacao: String(r.classificacao || "A4") as Classificacao,
      ano: Number(r.ano || 2025),
      docenteIds: String(r.docenteIds || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean),
      discenteIds: String(r.discenteIds || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean),
      egressoIds: String(r.egressoIds || "")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean),
      entreMelhores10: bool(r.entreMelhores10),
    }));
  }

  return next;
}

export function downloadCsvTemplate() {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet([
      {
        id: "dp-exemplo",
        nome: "Nome Completo",
        categoria: "permanente",
        linha: "Gestão e Tecnologia",
        cargaGraduacaoAno: 180,
        horasPpgQuadrienio: 240,
        horasSemanaPpg: 22,
        cargaEnsinoPpg: 60,
        orientacoesAtivas: 4,
        projetoPci: false,
        hIndexScopus: 8,
        hSpell: 7,
        captaRecursosExternos: true,
        bolsaProdutividade: false,
        acoesImpacto: true,
      },
    ]),
    "Docentes",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet([
      {
        id: "ds-exemplo",
        nome: "Nome Discente",
        tipo: "doutorado",
        linha: "Gestão e Tecnologia",
        anoIngresso: 2023,
        anoDefesa: "",
        empregado: false,
        areaAtuacao: "",
        destaque: false,
        janelaDestaque: "",
        relato: "",
        producaoVinculada: true,
        artigos: 1,
        eventos: 2,
        pontosProducao: 70,
      },
    ]),
    "DiscentesEgressos",
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet([
      {
        id: "pr-exemplo",
        titulo: "Artigo exemplo",
        tipo: "bibliografica",
        classificacao: "A2",
        ano: 2025,
        docenteIds: "dp-exemplo",
        discenteIds: "ds-exemplo",
        egressoIds: "",
        entreMelhores10: false,
      },
    ]),
    "Producoes",
  );
  XLSX.writeFile(wb, "modelo-importacao-ppggo.xlsx");
}
