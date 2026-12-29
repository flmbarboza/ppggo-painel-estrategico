export type CategoriaDocente = "permanente" | "colaborador" | "visitante";
export type NivelPrograma = "mestrado" | "doutorado" | "mestrado_doutorado";
export type TipoDiscente = "mestrado" | "doutorado" | "egresso";
export type TipoProducao = "bibliografica" | "ptt" | "evento";
export type JanelaEgresso = "2024-2028" | "2019-2023" | "2014-2018";
export type FarolNivel = "verde" | "amarelo" | "vermelho";

export type Classificacao =
  | "MB"
  | "B"
  | "R"
  | "F"
  | "TA1"
  | "TA2"
  | "TA3"
  | "TA4";

export interface Docente {
  id: string;
  nome: string;
  categoria: CategoriaDocente;
  linha: string;
  cargaGraduacaoAno: number;
  // CHG não se aplica / valor não importa para este docente (check editável).
  chgNaoSeAplica?: boolean;
  horasPpgQuadrienio: number;
  horasSemanaPpg: number;
  cargaEnsinoPpg: number;
  orientacoesAtivas: number;
  projetoPci: boolean;
  hIndexScopus: number;
  hSpell: number;
  captaRecursosExternos: boolean;
  bolsaProdutividade: boolean;
  acoesImpacto: boolean;
  lattes?: string;
}

export interface Discente {
  id: string;
  nome: string;
  tipo: TipoDiscente;
  linha: string;
  anoIngresso: number;
  anoDefesa?: number;
  orientador?: string;
  tituloTrabalho?: string;
  empregado: boolean;
  areaAtuacao: string;
  destaque: boolean;
  janelaDestaque?: JanelaEgresso;
  relato: string;
  producaoVinculada: boolean;
  artigos: number;
  eventos: number;
  pontosProducao: number;
}

export interface Producao {
  id: string;
  titulo: string;
  tipo: TipoProducao;
  classificacao: Classificacao;
  ano: number;
  docenteIds: string[];
  discenteIds: string[];
  egressoIds: string[];
  entreMelhores10: boolean;
  autores?: string;
  veiculo?: string;
  doi?: string;
  volume?: string;
  numero?: string;
  paginas?: string;
  // Docentes que selecionaram esta produção para suas 4 melhores (2.4).
  // Restrições da ficha: máx. 4 por docente, máx. 2 docentes por produção,
  // composição mínima de 1 PTT + 2 bibliográficas.
  selecionadaPor?: string[];
}

export interface Autoavaliacao {
  politicaAtiva: boolean;
  ultimaRodada: string;
  participacaoComunidade: number;
  relatorioDisponivel: boolean;
  gestaoParticipativa: number;
  identidade: number;
  infraestrutura: number;
  planejamento: number;
  alinhamentoPdi: number;
  equidadeInclusao: number;
  visibilidade: number;
  inovacao: number;
}

export interface CasoImpacto {
  id: string;
  titulo: string;
  descricao: string;
  evidencias: string;
  periodo: string;
}

export interface ProjetoFinanciado {
  id: string;
  titulo: string;
  agencia: string;
  valor: number;
  docenteId: string;
  internacional: boolean;
  vigencia: string;
}

export interface ProgramaConfig {
  nome: string;
  instituicao: string;
  nivel: NivelPrograma;
  linhas: string[];
  medianaArea: number;
  nMelhoresProdutos: number;
  ciclo: string;
  /** Cenário APCN: simula exigências do doutorado sem alterar a avaliação vigente. */
  cenarioDoutorado: boolean;
}

export interface AppState {
  config: ProgramaConfig;
  docentes: Docente[];
  discentes: Discente[];
  producoes: Producao[];
  autoavaliacao: Autoavaliacao;
  casosImpacto: CasoImpacto[];
  projetos: ProjetoFinanciado[];
  // ids excluídos pelo usuário: não voltam ao mesclar com o seed.
  excluidas?: string[];
}

export interface ItemScore {
  codigo: string;
  nome: string;
  pesoNoQuesito: number;
  valor: number;
  detalhes: string[];
}

export interface QuesitoScore {
  codigo: string;
  nome: string;
  peso: number;
  valor: number;
  itens: ItemScore[];
}

export interface ProgramaScore {
  geral: number;
  notaEstimada: 3 | 4 | 5;
  conceito: string;
  quesitos: QuesitoScore[];
}

export interface Alerta {
  id: string;
  titulo: string;
  descricao: string;
  nivel: FarolNivel;
  comissao: "CAAE" | "CAPP" | "CPECI" | "COORD";
}
