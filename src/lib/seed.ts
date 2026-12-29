import { LINHAS_PADRAO } from "./constants";
import type { AppState, CategoriaDocente, Docente } from "./types";
import { PRODUCOES_SEED } from "./producoes-seed";
import { DISCENTES_SEED } from "./discentes-seed";

// Base real levantada em 25/12/2026 a partir do site oficial do PPGGO
// (ppggo.fagen.ufu.br/pessoas/docentes) e dos currículos Lattes.
// Campos ainda não levantados (carga horária, orientações, H-index) ficam em 0
// e devem ser preenchidos pela secretaria/coordenação — 0 aqui significa
// "não cadastrado", não desempenho zero.
const GE = LINHAS_PADRAO[0];
const GP = LINHAS_PADRAO[1];
const AMBAS = `${GE} / ${GP}`;

type SeedDocente = [
  nome: string,
  categoria: CategoriaDocente,
  linha: string,
  lattes: string,
  extra?: Partial<Docente>,
];

const DOCENTES: SeedDocente[] = [
  ["Antonio Sergio Torres Penedo", "permanente", GE, "6987375118761399"],
  ["Carla Bonato Marcolin", "permanente", GE, "3648130183559806", { captaRecursosExternos: true }],
  ["Carlos Roberto Domingues", "permanente", GE, "4672727057809200", { captaRecursosExternos: true }],
  ["Cintia Rodrigues de Oliveira", "permanente", AMBAS, "8358316505475749", { bolsaProdutividade: true, captaRecursosExternos: true }],
  ["Cristiane Betanho", "permanente", GP, "4602570910313960", { captaRecursosExternos: true, acoesImpacto: true }],
  ["Flavio Luiz de Moraes Barboza", "permanente", GP, "4204955149040832", { captaRecursosExternos: true, acoesImpacto: true }],
  ["Jaluza Maria Lima Silva Borsatto", "permanente", GP, "5710842485028033", { captaRecursosExternos: true, acoesImpacto: true }],
  ["Janaína Maria Bueno", "permanente", GE, "9091229487265299", { captaRecursosExternos: true }],
  ["José Eduardo Ferreira Lopes", "permanente", GP, "1181111177305483", { captaRecursosExternos: true }],
  ["Kárem Cristina de Sousa Ribeiro", "permanente", GE, "4700574397199469"],
  ["Luciana Carvalho", "permanente", AMBAS, "1072570939218844", { captaRecursosExternos: true }],
  // Sem linha de pesquisa nas páginas do site em 25/12/2026 — a definir pela coordenação.
  ["Luciana Oranges Cezarino", "permanente", "A definir", "1145031222379895", { bolsaProdutividade: true, captaRecursosExternos: true }],
  ["Márcio Lopes Pimenta", "permanente", GP, "3026927581342826", { bolsaProdutividade: true, captaRecursosExternos: true }],
  ["Vérica Marconi Freitas de Paula", "permanente", GE, "7888409271047223", { captaRecursosExternos: true }],
  ["Verônica Angélica Freitas de Paula", "permanente", GE, "0116513470932691", { captaRecursosExternos: true }],
  ["Vinícius Silva Pereira", "permanente", AMBAS, "0266010376410444", { captaRecursosExternos: true }],
  ["Leonardo Caixeta de Castro Maia", "colaborador", GE, "6283923655965544"],
  ["Márcia Mitie Durante Maemura", "colaborador", GE, "4615019378986193"],
  ["Peterson Elizandro Gandolfi", "colaborador", GP, "8009321964299536"],
  ["Rodrigo Miranda", "colaborador", AMBAS, "8287221667041691"],
];

// H SPELL coletado automaticamente em spell.org.br/autores em 28/12/2026.
// Cristiane Betanho, Vérica Paula e Rodrigo Miranda: perfil não localizado.
const H_SPELL: Record<string, number> = {
  "Antonio Sergio Torres Penedo": 3,
  "Carla Bonato Marcolin": 3,
  "Carlos Roberto Domingues": 4,
  "Cintia Rodrigues de Oliveira": 7,
  "Flavio Luiz de Moraes Barboza": 2,
  "Jaluza Maria Lima Silva Borsatto": 3,
  "Janaína Maria Bueno": 4,
  "José Eduardo Ferreira Lopes": 1,
  "Kárem Cristina de Sousa Ribeiro": 7,
  "Luciana Carvalho": 3,
  "Luciana Oranges Cezarino": 2,
  "Márcio Lopes Pimenta": 3,
  "Verônica Angélica Freitas de Paula": 2,
  "Vinícius Silva Pereira": 4,
  "Leonardo Caixeta de Castro Maia": 1,
};

// H aproximado via Semantic Scholar em 28/12/2026 (NÃO é o H Scopus oficial;
// homônimos conferidos pelo nome; Luciana Carvalho ficou sem valor por ambiguidade).
const H_SCOPUS_APROX: Record<string, number> = {
  "Antonio Sergio Torres Penedo": 5,
  "Carla Bonato Marcolin": 8,
  "Carlos Roberto Domingues": 4,
  "Cintia Rodrigues de Oliveira": 8,
  "Cristiane Betanho": 3,
  "Flavio Luiz de Moraes Barboza": 4,
  "Jaluza Maria Lima Silva Borsatto": 7,
  "Janaína Maria Bueno": 5,
  "José Eduardo Ferreira Lopes": 4,
  "Kárem Cristina de Sousa Ribeiro": 8,
  "Luciana Oranges Cezarino": 17,
  "Márcio Lopes Pimenta": 17,
  "Vérica Marconi Freitas de Paula": 2,
  "Verônica Angélica Freitas de Paula": 5,
  "Vinícius Silva Pereira": 5,
  "Leonardo Caixeta de Castro Maia": 2,
  "Márcia Mitie Durante Maemura": 2,
  "Peterson Elizandro Gandolfi": 4,
  "Rodrigo Miranda": 12,
};

function slug(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function createSeed(): AppState {
  const docentes: Docente[] = DOCENTES.map(([nome, categoria, linha, lattes, extra]) => ({
    id: `dp-${slug(nome)}`,
    nome,
    categoria,
    linha,
    cargaGraduacaoAno: 0,
    horasPpgQuadrienio: 0,
    horasSemanaPpg: 0,
    cargaEnsinoPpg: 0,
    orientacoesAtivas: 0,
    projetoPci: false,
    hIndexScopus: H_SCOPUS_APROX[nome] ?? 0,
    hSpell: H_SPELL[nome] ?? 0,
    captaRecursosExternos: false,
    bolsaProdutividade: false,
    acoesImpacto: false,
    lattes: `http://lattes.cnpq.br/${lattes}`,
    ...extra,
  }));

  return {
    config: {
      nome: "Programa de Pós-Graduação em Gestão Organizacional",
      instituicao: "PPGGO / FAGEN / UFU",
      nivel: "mestrado",
      linhas: [...LINHAS_PADRAO],
      // Referência interna provisória (escala 0-100); a ficha avalia por
      // estratificação comparativa a posteriori, sem corte publicado.
      medianaArea: 4,
      nMelhoresProdutos: 4,
      ciclo: "2025–2028",
      cenarioDoutorado: false,
    },
    docentes,
    // Discentes, egressos, produções, casos e projetos entram na reconstrução
    // da base (secretaria + Lattes + verificação mensal), sem dados de exemplo.
    discentes: DISCENTES_SEED,
    producoes: PRODUCOES_SEED,
    autoavaliacao: {
      politicaAtiva: false,
      ultimaRodada: "",
      participacaoComunidade: 30,
      relatorioDisponivel: false,
      gestaoParticipativa: 40,
      identidade: 0,
      infraestrutura: 0,
      planejamento: 50,
      alinhamentoPdi: 60,
      equidadeInclusao: 40,
      visibilidade: 40,
      inovacao: 0,
    },
    casosImpacto: [
      { id: "imp-gee-hc", titulo: "Inventário de emissões GEE do HC-UFU (Jaluza Borsatto)", descricao: "Primeiro inventário de gases de efeito estufa do Hospital de Clínicas da UFU/Ebserh, no Projeto Hospitais Saudáveis.", evidencias: "Prêmio Amigo do Meio Ambiente 2024 (categoria Clima e Saúde); 15 premiadas entre mais de 180 iniciativas; entrega formal à superintendência do HC-UFU.", periodo: "2024" },
      { id: "imp-feirinha", titulo: "Feirinha Solidária da UFU (Cristiane Betanho)", descricao: "Feira semanal de economia popular solidária e agroecologia no Campus Santa Mônica.", evidencias: "20 famílias de agricultores familiares comercializando diretamente (2024); mais de 10 anos de atuação.", periodo: "2014–2026" },
      { id: "imp-agenda2030-dmae", titulo: "Agenda 2030 no Dmae (Jaluza Borsatto)", descricao: "Acompanhamento das iniciativas do Departamento Municipal de Água e Esgoto de Uberlândia frente aos ODS.", evidencias: "Artigo na Revista do TCU (2026) sobre 21 iniciativas; Dmae finalista do Prêmio Seriema 2026; Selo ODS Educação UFU 2024.", periodo: "2024–2026" },
      { id: "imp-ia-vigilancia", titulo: "IA na Vigilância Sanitária (Regina Hasegawa, egressa)", descricao: "Projeto de inteligência artificial para transformar dados da Vigilância Sanitária em inteligência para a saúde pública.", evidencias: "Premiado no Seminário Nacional de Inteligência Artificial no SUS (2026). Adoção plena em Uberlândia a confirmar.", periodo: "2026" },
      { id: "imp-pacto-inovacao", titulo: "Pacto pela Inovação de Uberlândia (Victor Eduardo Silva)", descricao: "Pesquisa do PPGGO com recomendações de reestruturação administrativa e gestão de lideranças do Pacto.", evidencias: "12 recomendações apresentadas às lideranças, entregues em documento e pitch (2026). Implementação a acompanhar.", periodo: "2026" },
      { id: "imp-trendprix", titulo: "TrendPrix (Flávio Barboza)", descricao: "Startup de previsões financeiras com inteligência artificial, incubada na UFU (CIAEM).", evidencias: "Incubação na UFU, fomento FAPEMIG e cobertura de imprensa (2022). Clientes/receita a documentar internamente.", periodo: "2022–2026" },
      { id: "imp-lei-rouanet", titulo: "Guia Prático da Lei Rouanet (PPGGO)", descricao: "Guia contra desinformação sobre a Lei Rouanet, voltado a gestores e produtores culturais.", evidencias: "Produto orientador noticiado pela UFU (2026); adoção formal por órgão público a confirmar.", periodo: "2026" },
      { id: "imp-repositorio-ptt", titulo: "Repositório de Produtos Técnicos-Tecnológicos do PPGGO", descricao: "Coleção pública dos PTT do programa no Repositório Institucional da UFU.", evidencias: "Lançamento noticiado pelo programa em 2025; quantidade de itens depositados a conferir.", periodo: "2025" },
      { id: "imp-livro-gp", titulo: "Livro sobre gestão de pessoas no Brasil (Ricardo Rezende, egresso)", descricao: "Obra coletiva sobre o desenvolvimento da gestão de pessoas no Brasil, derivada da trajetória no programa.", evidencias: "19 capítulos e cerca de 30 autores; notícia Comunica UFU (2022).", periodo: "2022" },
      { id: "imp-intelecto-sebrae", titulo: "Programa Intelecto UFU–SEBRAE", descricao: "Aceleração e transferência de tecnologias da UFU ao mercado, com o SEBRAE.", evidencias: "22 tecnologias contempladas no edital 2026. Vínculo docente do PPGGO a confirmar.", periodo: "2026" },
    ],
    projetos: [
      { id: "proj-acot", titulo: "ACOT — Arctic Attitude / Latin American Culture (FAGEN–University of Oulu)", agencia: "Erasmus+ (UE) / CAPES", valor: 0, docenteId: "dp-veronica-angelica-freitas-de-paula", internacional: true, vigencia: "2022–2024" },
      { id: "proj-oulu-ksi", titulo: "Cooperação FAGEN–Kerttu Saalasti Institute, University of Oulu (Finlândia)", agencia: "CAPES-PrInt", valor: 0, docenteId: "dp-verica-marconi-freitas-de-paula", internacional: true, vigencia: "2018–2026" },
      { id: "proj-rede-acordos", titulo: "Rede de acordos internacionais do PPGGO (Portugal, Espanha, Canadá, Reino Unido)", agencia: "Acordos institucionais UFU", valor: 0, docenteId: "dp-flavio-luiz-de-moraes-barboza", internacional: true, vigencia: "a confirmar (página de 2022)" },
    ],
  };
}
