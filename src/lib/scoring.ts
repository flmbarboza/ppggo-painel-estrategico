import { media, PONTOS_QUALIS, JANELAS, clamp } from "./constants";
import type {
  Alerta,
  AppState,
  ItemScore,
  ProgramaScore,
  QuesitoScore,
} from "./types";

function pontos(classificacao: keyof typeof PONTOS_QUALIS) {
  return PONTOS_QUALIS[classificacao];
}

function mediana(nums: number[]) {
  const vals = nums.filter((n) => n > 0).sort((a, b) => a - b);
  if (!vals.length) return 0;
  const meio = Math.floor(vals.length / 2);
  return vals.length % 2 ? vals[meio] : (vals[meio - 1] + vals[meio]) / 2;
}

function escalaMeta(valor: number, meta: number) {
  if (meta <= 0) return 0;
  return clamp((valor / meta) * 100);
}

export function ndp(state: AppState) {
  return state.docentes.filter((d) => d.categoria === "permanente");
}

export function calcularScore(state: AppState): ProgramaScore {
  const permanentes = ndp(state);
  const egressos = state.discentes.filter((d) => d.tipo === "egresso");
  const doutorandos = state.discentes.filter((d) => d.tipo === "doutorado");
  const defesas = state.discentes.filter((d) => d.anoDefesa);

  const pctCapta =
    permanentes.length === 0
      ? 0
      : (permanentes.filter((d) => d.captaRecursosExternos || d.bolsaProdutividade)
          .length /
          permanentes.length) *
        100;

  const a = state.autoavaliacao;
  const item11 = clamp(
    a.identidade * 0.3 + a.infraestrutura * 0.3 + escalaMeta(pctCapta, 50) * 0.4,
  );
  const item12 = clamp(
    (a.politicaAtiva ? 30 : 0) +
      (a.relatorioDisponivel ? 20 : 0) +
      a.participacaoComunidade * 0.25 +
      a.gestaoParticipativa * 0.25,
  );
  const item13 = clamp(
    a.planejamento * 0.4 + a.alinhamentoPdi * 0.3 + a.equidadeInclusao * 0.3,
  );

  const pctDefesasProd =
    defesas.length === 0
      ? 0
      : (defesas.filter((d) => d.producaoVinculada).length / defesas.length) * 100;
  const mediaPontosEgressos = media(egressos.map((e) => e.pontosProducao));
  const item21 = clamp(pctDefesasProd * 0.55 + escalaMeta(mediaPontosEgressos, 4) * 0.45);

  const preenchidos = JANELAS.reduce((acc, janela) => {
    const n = egressos.filter((e) => e.destaque && e.janelaDestaque === janela).length;
    return acc + Math.min(5, n);
  }, 0);
  const relatos = egressos.filter((e) => e.destaque && e.relato.trim().length > 40).length;
  const emprego = egressos.length
    ? (egressos.filter((e) => e.empregado).length / egressos.length) * 100
    : 0;
  const item22 = clamp((preenchidos / 15) * 70 + Math.min(15, relatos) + emprego * 0.15);

  const universo23 = [...doutorandos, ...egressos];
  const pctArtigos =
    universo23.length === 0
      ? 0
      : (universo23.filter((d) => d.artigos > 0).length / universo23.length) * 100;
  const melhoresDiscentes = universo23
    .map((d) => d.pontosProducao)
    .sort((a, b) => b - a)
    .slice(0, Math.max(1, universo23.length));
  const mediaMelhor = media(melhoresDiscentes);
  const pctEventos =
    universo23.length === 0
      ? 0
      : (universo23.filter((d) => d.eventos > 0).length / universo23.length) * 100;
  const infracoesDiscentes = state.producoes.filter((p) => p.discenteIds.length > 2).length;
  const penalidade23 = infracoesDiscentes * 8;
  const item23 = clamp(
    pctArtigos * 0.4 + escalaMeta(mediaMelhor, 4) * 0.35 + pctEventos * 0.25 - penalidade23,
  );

  const n = state.config.nMelhoresProdutos;
  const mediasDp = permanentes.map((dp) => {
    const selecionadas = state.producoes.filter((p) =>
      (p.selecionadaPor ?? []).includes(dp.id),
    );
    const base = selecionadas.length
      ? selecionadas
      : state.producoes.filter((p) => p.docenteIds.includes(dp.id));
    const prods = base
      .map((p) => pontos(p.classificacao))
      .sort((a, b) => b - a)
      .slice(0, n);
    return media(prods);
  });
  const mediaNMelhores = media(mediasDp);
  const pctMediana =
    mediasDp.length === 0
      ? 0
      : (mediasDp.filter((m) => m >= state.config.medianaArea).length / mediasDp.length) *
        100;

  const semRequisitoProf = permanentes.filter((dp) => {
    const prods = state.producoes.filter((p) => p.docenteIds.includes(dp.id));
    const ptt = prods.filter((p) => p.tipo === "ptt").length;
    const bib = prods.filter((p) => p.tipo === "bibliografica").length;
    return ptt < 1 || bib < 2;
  }).length;
  const infracoesDp = state.producoes.filter(
    (p) => (p.selecionadaPor ?? []).length > 2,
  ).length;
  const item24 = clamp(
    escalaMeta(mediaNMelhores, Math.max(state.config.medianaArea, 1)) * 0.55 +
      pctMediana * 0.45 -
      semRequisitoProf * 4 -
      infracoesDp * 6,
  );

  const projetosInternacionais = state.projetos.filter((p) => p.internacional).length;
  const item31 = clamp(
    a.visibilidade * 0.7 + Math.min(100, projetosInternacionais * 25) * 0.3,
  );

  const casosOk = state.casosImpacto.filter(
    (c) => c.titulo.trim() && c.descricao.trim().length > 80,
  ).length;
  const item32 = clamp(
    a.inovacao * 0.6 + Math.min(100, casosOk * 25) * 0.4,
  );

  const top10 = [...state.producoes]
    .sort((a, b) => pontos(b.classificacao) - pontos(a.classificacao))
    .slice(0, 10);
  const mediaTop10 = media(top10.map((p) => pontos(p.classificacao)));
  const marcados = state.producoes.filter((p) => p.entreMelhores10).length;
  const hScopus = mediana(permanentes.map((d) => d.hIndexScopus));
  const hSpell = mediana(permanentes.map((d) => d.hSpell));
  const pctImpacto =
    permanentes.length === 0
      ? 0
      : (permanentes.filter((d) => d.acoesImpacto).length / permanentes.length) * 100;
  // Qualificadores (10 produtos) 50% + indicadores (mediana H e NDP em impacto) 50%.
  const item33 = clamp(
    (escalaMeta(mediaTop10, 8) * 0.5 + Math.min(100, marcados * 10) * 0.5) * 0.5 +
      (escalaMeta(hScopus, 12) * 0.35 + escalaMeta(hSpell, 10) * 0.25 + escalaMeta(pctImpacto, 50) * 0.4) * 0.5,
  );

  const q1itens: ItemScore[] = [
    {
      codigo: "1.1",
      nome: "Articulação, coerência, adequação e infraestrutura",
      pesoNoQuesito: 60,
      valor: item11,
      detalhes: [
        `Identidade ${a.identidade.toFixed(0)} / Infra ${a.infraestrutura.toFixed(0)}`,
        `NDP com recursos externos ou bolsa: ${pctCapta.toFixed(0)}% (meta ≥ 50%)`,
      ],
    },
    {
      codigo: "1.2",
      nome: "Autoavaliação do programa",
      pesoNoQuesito: 20,
      valor: item12,
      detalhes: [
        `Política ${a.politicaAtiva ? "ativa" : "inativa"} · Relatório ${a.relatorioDisponivel ? "publicado" : "pendente"}`,
        `Participação da comunidade: ${a.participacaoComunidade}%`,
      ],
    },
    {
      codigo: "1.3",
      nome: "Planejamento estratégico do programa",
      pesoNoQuesito: 20,
      valor: item13,
      detalhes: [
        `Planejamento ${a.planejamento} · PDI ${a.alinhamentoPdi} · Equidade ${a.equidadeInclusao}`,
      ],
    },
  ];

  const q2itens: ItemScore[] = [
    {
      codigo: "2.1",
      nome: "Qualidade de teses e dissertações",
      pesoNoQuesito: 20,
      valor: item21,
      detalhes: [
        `Ind. 2.1.3 defesas com produção vinculada: ${pctDefesasProd.toFixed(0)}%`,
        `Ind. 2.1.4 média de pontos de egressos: ${mediaPontosEgressos.toFixed(1)}`,
      ],
    },
    {
      codigo: "2.2",
      nome: "Destino e atuação dos egressos",
      pesoNoQuesito: 20,
      valor: item22,
      detalhes: [
        `Egressos de destaque preenchidos: ${preenchidos}/15 (5 por janela)`,
        `Empregabilidade dos egressos: ${emprego.toFixed(0)}%`,
      ],
    },
    {
      codigo: "2.3",
      nome: "Produção discente e de egressos",
      pesoNoQuesito: 20,
      valor: item23,
      detalhes: [
        `Ind. 2.3.1 com artigos: ${pctArtigos.toFixed(0)}% · 2.3.3 eventos: ${pctEventos.toFixed(0)}%`,
        `Ind. 2.3.2 média da melhor produção: ${mediaMelhor.toFixed(1)} · travas discentes: ${infracoesDiscentes}`,
      ],
    },
    {
      codigo: "2.4",
      nome: "Produção do NDP",
      pesoNoQuesito: 40,
      valor: item24,
      detalhes: [
        `Ind. 2.4.1 média dos ${n} melhores: ${mediaNMelhores.toFixed(1)} (mediana área ${state.config.medianaArea})`,
        `Ind. 2.4.2 NDP na mediana: ${pctMediana.toFixed(0)}% · DPs sem 1 PTT + 2 bib: ${semRequisitoProf}`,
      ],
    },
  ];

  const q3itens: ItemScore[] = [
    {
      codigo: "3.1",
      nome: "Inserção, visibilidade e popularização da ciência",
      pesoNoQuesito: 25,
      valor: item31,
      detalhes: [
        `Visibilidade (avaliação interna): ${a.visibilidade}`,
        `Projetos internacionais cadastrados: ${projetosInternacionais}`,
      ],
    },
    {
      codigo: "3.2",
      nome: "Inovação, transferência e compartilhamento de conhecimento",
      pesoNoQuesito: 25,
      valor: item32,
      detalhes: [
        `Inovação (avaliação interna): ${a.inovacao}`,
        `Casos de transferência/impacto documentados: ${casosOk}`,
      ],
    },
    {
      codigo: "3.3",
      nome: "Impactos do programa para a sociedade",
      pesoNoQuesito: 50,
      valor: item33,
      detalhes: [
        `10 produtos de maior impacto: ${marcados}/10 marcados · média ${mediaTop10.toFixed(1)}`,
        `Mediana H Scopus ${hScopus.toFixed(1)} · H SPELL ${hSpell.toFixed(1)} · NDP em impacto ${pctImpacto.toFixed(0)}%`,
      ],
    },
  ];

  const pondera = (itens: ItemScore[]) =>
    itens.reduce((acc, i) => acc + i.valor * (i.pesoNoQuesito / 100), 0);

  const quesitos: QuesitoScore[] = [
    {
      codigo: "Q1",
      nome: "Programa",
      peso: 30,
      valor: pondera(q1itens),
      itens: q1itens,
    },
    {
      codigo: "Q2",
      nome: "Formação e produção intelectual",
      peso: 40,
      valor: pondera(q2itens),
      itens: q2itens,
    },
    {
      codigo: "Q3",
      nome: "Impacto na sociedade",
      peso: 30,
      valor: pondera(q3itens),
      itens: q3itens,
    },
  ];

  const geral = quesitos.reduce((acc, q) => acc + q.valor * (q.peso / 100), 0);
  const notaEstimada: 3 | 4 | 5 = geral >= 80 ? 5 : geral >= 60 ? 4 : 3;
  const conceito = notaEstimada === 5 ? "Muito Bom" : notaEstimada === 4 ? "Bom" : "Regular";

  return { geral, notaEstimada, conceito, quesitos };
}

export function calcularAlertas(state: AppState): Alerta[] {
  const alertas: Alerta[] = [];
  const permanentes = ndp(state);
  const colaboradores = state.docentes.filter((d) => d.categoria === "colaborador");
  const total = state.docentes.filter((d) => d.categoria !== "visitante");
  const minNdp = state.config.cenarioDoutorado || state.config.nivel !== "mestrado" ? 12 : 10;

  alertas.push({
    id: "ndp-tamanho",
    titulo: "Tamanho do NDP",
    descricao: `${permanentes.length} docentes permanentes (mínimo ${minNdp}${state.config.cenarioDoutorado ? " no cenário doutorado" : " no mestrado profissional"})`,
    nivel: permanentes.length >= minNdp ? "verde" : "vermelho",
    comissao: "CPECI",
  });

  for (const linha of state.config.linhas) {
    const n = permanentes.filter((d) => d.linha.includes(linha)).length;
    alertas.push({
      id: `linha-${linha}`,
      titulo: `Docentes na linha ${linha}`,
      descricao: `${n} DP na linha (mínimo 4)`,
      nivel: n >= 4 ? "verde" : n >= 3 ? "amarelo" : "vermelho",
      comissao: "CPECI",
    });
  }

  const pctColab = total.length ? (colaboradores.length / total.length) * 100 : 0;
  alertas.push({
    id: "colab-headcount",
    titulo: "Limite de colaboradores (pessoas)",
    descricao: `${pctColab.toFixed(1)}% do corpo docente (máximo 30%)`,
    nivel: pctColab <= 30 ? "verde" : pctColab <= 35 ? "amarelo" : "vermelho",
    comissao: "CPECI",
  });

  const cargaTotal = total.reduce(
    (acc, d) => acc + d.cargaEnsinoPpg + d.orientacoesAtivas * 10,
    0,
  );
  const cargaColab = colaboradores.reduce(
    (acc, d) => acc + d.cargaEnsinoPpg + d.orientacoesAtivas * 10,
    0,
  );
  const pctCarga = cargaTotal ? (cargaColab / cargaTotal) * 100 : 0;
  alertas.push({
    id: "colab-carga",
    titulo: "Limite de colaboradores (carga)",
    descricao: `${pctCarga.toFixed(1)}% da carga de ensino/orientação (máximo 20%)`,
    nivel: pctCarga <= 20 ? "verde" : pctCarga <= 25 ? "amarelo" : "vermelho",
    comissao: "CPECI",
  });

  const excessoGrad = state.docentes.filter((d) => !d.chgNaoSeAplica && d.cargaGraduacaoAno > 300);
  alertas.push({
    id: "ch-grad",
    titulo: "CHG — carga horária na graduação",
    descricao:
      excessoGrad.length === 0
        ? "Nenhum docente acima de 300h/ano na graduação"
        : `${excessoGrad.length} docente(s) acima de 300h/ano: ${excessoGrad.map((d) => d.nome).join(", ")}`,
    nivel: excessoGrad.length === 0 ? "verde" : "vermelho",
    comissao: "CPECI",
  });

  const baixoPpg = permanentes.filter((d) => d.horasPpgQuadrienio < 60);
  alertas.push({
    id: "ch-ppg",
    titulo: "Horas no PPG no quadriênio",
    descricao:
      baixoPpg.length === 0
        ? "Todos os permanentes com ≥ 60h no PPG no quadriênio"
        : `${baixoPpg.length} DP com menos de 60h: ${baixoPpg.map((d) => d.nome).join(", ")}`,
    nivel: baixoPpg.length === 0 ? "verde" : "vermelho",
    comissao: "CPECI",
  });

  const tetoOri = permanentes.filter((d) =>
    d.projetoPci ? d.orientacoesAtivas > 10 : d.orientacoesAtivas > 8,
  );
  const pertoTeto = permanentes.filter((d) =>
    d.projetoPci
      ? d.orientacoesAtivas === 9 || d.orientacoesAtivas === 10
      : d.orientacoesAtivas === 8,
  );
  alertas.push({
    id: "teto-orientacoes",
    titulo: "Teto de orientações simultâneas",
    descricao:
      tetoOri.length > 0
        ? `${tetoOri.length} DP acima do teto (>8, ou >10 em PCI)`
        : pertoTeto.length
          ? `${pertoTeto.length} DP no limite de orientações`
          : "Orientações dentro do teto normativo",
    nivel: tetoOri.length ? "amarelo" : pertoTeto.length ? "amarelo" : "verde",
    comissao: "CAPP",
  });

  const dedicados = permanentes.filter((d) => d.horasSemanaPpg >= 20);
  const pctDed = permanentes.length ? (dedicados.length / permanentes.length) * 100 : 0;
  alertas.push({
    id: "dedicacao",
    titulo: "Dedicação prioritária ao PPG",
    descricao: `${pctDed.toFixed(0)}% do NDP com ≥ 20h/semana (meta ≥ 50%)`,
    nivel: pctDed >= 50 ? "verde" : pctDed >= 40 ? "amarelo" : "vermelho",
    comissao: "CPECI",
  });

  const capta =
    permanentes.length === 0
      ? 0
      : (permanentes.filter((d) => d.captaRecursosExternos || d.bolsaProdutividade).length /
          permanentes.length) *
        100;
  alertas.push({
    id: "capta-115",
    titulo: "Indicador 1.1.5 — captação / bolsa",
    descricao: `${capta.toFixed(0)}% do NDP com recurso externo ou bolsa de produtividade (meta ≥ 50%)`,
    nivel: capta >= 50 ? "verde" : capta >= 35 ? "amarelo" : "vermelho",
    comissao: "CPECI",
  });

  const coautDisc = state.producoes.filter((p) => p.discenteIds.length > 2);
  alertas.push({
    id: "coaut-disc",
    titulo: "Trava de coautoria discente",
    descricao:
      coautDisc.length === 0
        ? "Nenhuma produção com mais de 2 discentes"
        : `${coautDisc.length} produção(ões) com mais de 2 discentes`,
    nivel: coautDisc.length === 0 ? "verde" : "vermelho",
    comissao: "CAPP",
  });

  const coautDp = state.producoes.filter((p) => p.docenteIds.length > 2);
  alertas.push({
    id: "coaut-dp",
    titulo: "Trava de coautoria do NDP",
    descricao:
      coautDp.length === 0
        ? "Nenhuma produção com mais de 2 DPs"
        : `${coautDp.length} produção(ões) com mais de 2 DPs`,
    nivel: coautDp.length === 0 ? "verde" : "vermelho",
    comissao: "CAPP",
  });

  return alertas;
}

export function melhoresPorDocente(state: AppState, docenteId: string, n = 4) {
  return state.producoes
    .filter((p) => p.docenteIds.includes(docenteId))
    .sort((a, b) => PONTOS_QUALIS[b.classificacao] - PONTOS_QUALIS[a.classificacao])
    .slice(0, n);
}
