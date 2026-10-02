import { LINHAS_PADRAO, uid } from "./constants";
import type { AppState, Classificacao, Docente, Discente, Producao } from "./types";

const linhas = LINHAS_PADRAO;

function dp(
  nome: string,
  linha: number,
  extra: Partial<Docente> = {},
): Docente {
  return {
    id: uid("dp"),
    nome,
    categoria: "permanente",
    linha: linhas[linha],
    cargaGraduacaoAno: 180,
    horasPpgQuadrienio: 240,
    horasSemanaPpg: 22,
    cargaEnsinoPpg: 60,
    orientacoesAtivas: 5,
    projetoPci: false,
    hIndexScopus: 9,
    hSpell: 8,
    captaRecursosExternos: true,
    bolsaProdutividade: false,
    acoesImpacto: true,
    ...extra,
  };
}

export function createSeed(): AppState {
  const docentes: Docente[] = [
    dp("Ana Beatriz Mendes", 0, { bolsaProdutividade: true, hIndexScopus: 14, hSpell: 12, orientacoesAtivas: 7 }),
    dp("Carlos Eduardo Lima", 0, { horasSemanaPpg: 24, hIndexScopus: 11 }),
    dp("Fernanda Souza Prado", 0, { captaRecursosExternos: true, projetoPci: true, orientacoesAtivas: 9 }),
    dp("João Pedro Nogueira", 0, { cargaGraduacaoAno: 240, hIndexScopus: 8 }),
    dp("Mariana Alves Costa", 1, { bolsaProdutividade: true, hIndexScopus: 13, horasSemanaPpg: 28 }),
    dp("Rafael Tavares Dias", 1, { acoesImpacto: true, hSpell: 10 }),
    dp("Patrícia Gomes Rabelo", 1, { captaRecursosExternos: true, orientacoesAtivas: 6 }),
    dp("Luciana Ferreira Pinto", 1, { horasSemanaPpg: 18, captaRecursosExternos: false, acoesImpacto: false }),
    dp("Henrique Barbosa Silva", 2, { hIndexScopus: 10, bolsaProdutividade: true }),
    dp("Camila Rocha Martins", 2, { cargaGraduacaoAno: 210, horasPpgQuadrienio: 180 }),
    dp("Diego Santana Lopes", 2, { projetoPci: true, orientacoesAtivas: 8, horasSemanaPpg: 20 }),
    dp("Beatriz Cunha Oliveira", 2, { hSpell: 9, acoesImpacto: true }),
    dp("Paulo Henrique Vasconcelos", 0, { categoria: "permanente", horasSemanaPpg: 16, captaRecursosExternos: false }),
    dp("Sofia Almeida Rezende", 1, { hIndexScopus: 7, orientacoesAtivas: 4 }),
    {
      id: uid("col"),
      nome: "Marcos Vinícius Teixeira",
      categoria: "colaborador",
      linha: linhas[0],
      cargaGraduacaoAno: 120,
      horasPpgQuadrienio: 80,
      horasSemanaPpg: 8,
      cargaEnsinoPpg: 30,
      orientacoesAtivas: 2,
      projetoPci: false,
      hIndexScopus: 5,
      hSpell: 4,
      captaRecursosExternos: false,
      bolsaProdutividade: false,
      acoesImpacto: false,
    },
    {
      id: uid("col"),
      nome: "Elisa Monteiro Campos",
      categoria: "colaborador",
      linha: linhas[2],
      cargaGraduacaoAno: 90,
      horasPpgQuadrienio: 64,
      horasSemanaPpg: 6,
      cargaEnsinoPpg: 15,
      orientacoesAtivas: 1,
      projetoPci: false,
      hIndexScopus: 4,
      hSpell: 3,
      captaRecursosExternos: false,
      bolsaProdutividade: false,
      acoesImpacto: true,
    },
  ];

  const discentes: Discente[] = [
    { id: uid("ds"), nome: "Igor Martins", tipo: "doutorado", linha: linhas[0], anoIngresso: 2023, empregado: true, areaAtuacao: "Gestão pública", destaque: false, relato: "", producaoVinculada: true, artigos: 2, eventos: 3, pontosProducao: 85 },
    { id: uid("ds"), nome: "Larissa Pires", tipo: "doutorado", linha: linhas[1], anoIngresso: 2022, empregado: true, areaAtuacao: "Sustentabilidade", destaque: false, relato: "", producaoVinculada: true, artigos: 1, eventos: 2, pontosProducao: 70 },
    { id: uid("ds"), nome: "Thiago Ramos", tipo: "mestrado", linha: linhas[2], anoIngresso: 2024, empregado: false, areaAtuacao: "", destaque: false, relato: "", producaoVinculada: false, artigos: 0, eventos: 1, pontosProducao: 20 },
    { id: uid("ds"), nome: "Bruna Carvalho", tipo: "mestrado", linha: linhas[0], anoIngresso: 2023, anoDefesa: 2025, empregado: true, areaAtuacao: "Indústria 4.0", destaque: false, relato: "", producaoVinculada: true, artigos: 1, eventos: 2, pontosProducao: 55 },
    { id: uid("eg"), nome: "Renata Duarte", tipo: "egresso", linha: linhas[0], anoIngresso: 2020, anoDefesa: 2024, empregado: true, areaAtuacao: "Diretoria de inovação em multinacional", destaque: true, janelaDestaque: "2024-2028", relato: "Assumiu a diretoria de inovação aberta e liderou programa de transferência tecnológica com impacto em 12 plantas industriais no Brasil.", producaoVinculada: true, artigos: 3, eventos: 4, pontosProducao: 100 },
    { id: uid("eg"), nome: "Felipe Andrade", tipo: "egresso", linha: linhas[1], anoIngresso: 2019, anoDefesa: 2023, empregado: true, areaAtuacao: "Secretaria de Desenvolvimento Econômico", destaque: true, janelaDestaque: "2024-2028", relato: "Coordena política estadual de produtividade e publicou evidências de impacto em arranjos produtivos locais.", producaoVinculada: true, artigos: 2, eventos: 3, pontosProducao: 85 },
    { id: uid("eg"), nome: "Juliana Castro", tipo: "egresso", linha: linhas[2], anoIngresso: 2021, anoDefesa: 2025, empregado: true, areaAtuacao: "Consultoria em gestão de pessoas", destaque: true, janelaDestaque: "2024-2028", relato: "Fundou consultoria de equidade organizacional com atuação em 30 órgãos públicos e empresas de médio porte.", producaoVinculada: true, artigos: 2, eventos: 2, pontosProducao: 70 },
    { id: uid("eg"), nome: "André Luiz Pacheco", tipo: "egresso", linha: linhas[0], anoIngresso: 2016, anoDefesa: 2020, empregado: true, areaAtuacao: "Banco de desenvolvimento", destaque: true, janelaDestaque: "2019-2023", relato: "Implantou metodologia de avaliação de projetos de inovação em banco de fomento, com carteira superior a R$ 400 milhões.", producaoVinculada: true, artigos: 2, eventos: 2, pontosProducao: 85 },
    { id: uid("eg"), nome: "Natália Ribeiro", tipo: "egresso", linha: linhas[1], anoIngresso: 2017, anoDefesa: 2021, empregado: true, areaAtuacao: "ESG em cooperativa", destaque: true, janelaDestaque: "2019-2023", relato: "Estruturou a área de ESG e certificações socioambientais, com redução mensurável de emissões na cadeia de suprimentos.", producaoVinculada: true, artigos: 1, eventos: 3, pontosProducao: 55 },
    { id: uid("eg"), nome: "Gustavo Melo", tipo: "egresso", linha: linhas[2], anoIngresso: 2015, anoDefesa: 2018, empregado: true, areaAtuacao: "Docência em IES", destaque: true, janelaDestaque: "2014-2018", relato: "Ingressou na carreira docente e coordena núcleo de extensão em gestão de cooperativas da agricultura familiar.", producaoVinculada: true, artigos: 2, eventos: 4, pontosProducao: 70 },
    { id: uid("eg"), nome: "Helena Freitas", tipo: "egresso", linha: linhas[0], anoIngresso: 2014, anoDefesa: 2017, empregado: true, areaAtuacao: "Hospital universitário", destaque: true, janelaDestaque: "2014-2018", relato: "Reestruturou processos de gestão hospitalar com ganho de tempo de atendimento e publicação de protocolo adotado pela rede.", producaoVinculada: true, artigos: 1, eventos: 2, pontosProducao: 55 },
  ];

  const dps = docentes.filter((d) => d.categoria === "permanente");
  const classes: Classificacao[] = ["A1", "A2", "A3", "A4", "TA1", "TA2", "B1"];
  const producoes: Producao[] = [];

  dps.forEach((doc, i) => {
    const tipos: Array<Producao["tipo"]> = ["bibliografica", "bibliografica", "ptt", "evento"];
    tipos.forEach((tipo, j) => {
      const cls: Classificacao =
        tipo === "ptt" ? (j % 2 === 0 ? "TA1" : "TA2") : classes[(i + j) % classes.length];
      const disc = discentes.filter((s) => s.tipo !== "egresso").slice(i % 3, (i % 3) + 1);
      producoes.push({
        id: uid("pr"),
        titulo: `${tipo === "ptt" ? "PTT" : tipo === "evento" ? "Anais" : "Artigo"} — ${doc.nome.split(" ")[0]} ${2022 + j}`,
        tipo,
        classificacao: cls,
        ano: 2022 + (j % 4),
        docenteIds: [doc.id],
        discenteIds: disc.map((d) => d.id),
        egressoIds: j === 0 ? [discentes.find((d) => d.tipo === "egresso")!.id] : [],
        entreMelhores10: i < 3 && j === 0,
      });
    });
  });

  producoes[0].entreMelhores10 = true;
  producoes[1].entreMelhores10 = true;

  return {
    config: {
      nome: "Programa de Pós-Graduação em Gestão Organizacional",
      instituicao: "PPGGO / UFU",
      nivel: "mestrado_doutorado",
      linhas,
      medianaArea: 70,
      nMelhoresProdutos: 4,
      ciclo: "2025–2028",
    },
    docentes,
    discentes,
    producoes,
    autoavaliacao: {
      politicaAtiva: true,
      ultimaRodada: "2025-11",
      participacaoComunidade: 78,
      relatorioDisponivel: true,
      gestaoParticipativa: 82,
      identidade: 88,
      infraestrutura: 80,
      planejamento: 84,
      alinhamentoPdi: 76,
      equidadeInclusao: 72,
      visibilidade: 70,
      inovacao: 74,
    },
    casosImpacto: [
      {
        id: uid("ci"),
        titulo: "Observatório de produtividade em arranjos locais",
        descricao:
          "Parceria com o poder público e o setor produtivo para diagnóstico e intervenção em APLs do Triângulo Mineiro, com adoção de painéis de gestão e capacitação de 180 gestores. Evidências de aumento de faturamento médio e de formalização em cooperativas atendidas.",
        evidencias: "Relatórios de extensão, convênios, matérias na imprensa e indicadores de emprego formal.",
        periodo: "2021–2025",
      },
      {
        id: uid("ci"),
        titulo: "Protocolo de equidade em organizações públicas",
        descricao:
          "Desenvolvimento e transferência de protocolo de equidade e inclusão adotado por órgãos municipais e por empresas âncora da região, com formação de comitês internos e monitoramento de indicadores de acesso e permanência.",
        evidencias: "Portarias de adoção, listas de presença, avaliação de impacto qualitativa.",
        periodo: "2022–2026",
      },
    ],
    projetos: [
      {
        id: uid("pj"),
        titulo: "Gestão da inovação em cadeias agroindustriais",
        agencia: "FAPEMIG",
        valor: 280000,
        docenteId: dps[0].id,
        internacional: false,
        vigencia: "2024–2026",
      },
      {
        id: uid("pj"),
        titulo: "Transferência de conhecimento Sul–Sul em cooperativas",
        agencia: "CAPES PRINT",
        valor: 410000,
        docenteId: dps[4].id,
        internacional: true,
        vigencia: "2025–2028",
      },
    ],
  };
}
