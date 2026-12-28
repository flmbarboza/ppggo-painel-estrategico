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
  ["Cristiane Betanho", "permanente", GP, "4602570910313960", { captaRecursosExternos: true }],
  ["Flavio Luiz de Moraes Barboza", "permanente", GP, "4204955149040832", { captaRecursosExternos: true }],
  ["Jaluza Maria Lima Silva Borsatto", "permanente", GP, "5710842485028033", { captaRecursosExternos: true }],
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
    hIndexScopus: 0,
    hSpell: 0,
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
      participacaoComunidade: 0,
      relatorioDisponivel: false,
      gestaoParticipativa: 0,
      identidade: 0,
      infraestrutura: 0,
      planejamento: 0,
      alinhamentoPdi: 0,
      equidadeInclusao: 0,
      visibilidade: 0,
      inovacao: 0,
    },
    casosImpacto: [],
    projetos: [],
  };
}
