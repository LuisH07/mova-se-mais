export type UserRole = 'paciente' | 'fisioterapeuta';

export type FaixaEtaria = 'crianca' | 'adulto' | 'idoso';

export type ServicoCodigo =
  | 'avaliacao'
  | 'sessao_individual'
  | 'pacote_8_sessoes'
  | 'domiciliar'
  | 'grupo_funcional';

export type ModalidadeAtendimento =
  | 'Ortopédica e traumatológica'
  | 'Neurológica'
  | 'Geriátrica'
  | 'Preventiva e funcional'
  | 'Atendimento domiciliar';

export type StatusEvolucao = 'rascunho' | 'validada';

export type StatusAgenda = 'agendada' | 'compareceu' | 'falta' | 'cancelada';

export type CategoriaMeta = 'meta' | 'semana_concluida' | 'etapa_alcancada';

export type CategoriaRecompensa = 'brinde' | 'acessorio' | 'desconto' | 'grupo';

export type StatusResgate = 'solicitado' | 'entregue';

export type TipoExtrato = 'ganho' | 'resgate';

export type CategoriaExtrato =
  | 'comparecimento'
  | 'exercicio'
  | 'meta'
  | 'avaliacao_funcional'
  | 'semana_concluida'
  | 'etapa_alcancada'
  | 'resgate';

export type TipoComunidade = 'evento' | 'campanha' | 'grupo';

export interface UserProfile {
  uid: string;
  nome: string;
  email: string;
  role: UserRole;
  pacienteId?: string;
  isDemo: boolean;
  criadoEm: string;
}

export interface Paciente {
  id: string;
  nome: string;
  idade: number;
  faixaEtaria: FaixaEtaria;
  telefone: string;
  modalidadePrincipal: ModalidadeAtendimento;
  ativo: boolean;
  pontosSaldo: number;
  etapaAtual: string;
  semanaAtual: number;
  isDemo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface AvaliacaoFuncionalDados {
  mobilidade: string;
  dorEscala: number;
  limitacoes: string;
  observacoes: string;
}

export interface FichaAvaliacao {
  id: string;
  pacienteId: string;
  queixaPrincipal: string;
  historico: string;
  avaliacaoFuncional: AvaliacaoFuncionalDados;
  objetivos: string;
  ultimaAvaliacaoEm: string;
  atualizadoPor: string;
  isDemo: boolean;
}

export interface Evolucao {
  id: string;
  pacienteId: string;
  pacienteNome: string;
  data: string;
  textoClinico: string;
  resumoPaciente: string;
  status: StatusEvolucao;
  validada: boolean;
  validadaEm: string | null;
  validadaPor: string | null;
  isDemo: boolean;
  criadoEm: string;
}

export interface SessaoAgenda {
  id: string;
  pacienteId: string;
  pacienteNome: string;
  dataHora: string;
  servicoCodigo: ServicoCodigo;
  servicoNome: string;
  valorReferencia: number;
  modalidade: ModalidadeAtendimento;
  pacoteSessaoRef?: string;
  status: StatusAgenda;
  compareceu: boolean;
  pontosComparecimento: number;
  pontosCreditados: boolean;
  observacoes: string;
  isDemo: boolean;
  criadoEm: string;
}

export interface MetaTerapeutica {
  id: string;
  pacienteId: string;
  titulo: string;
  descricao: string;
  categoria: CategoriaMeta;
  semanaReferencia: number;
  pontos: number;
  concluida: boolean;
  concluidaEm: string | null;
  isDemo: boolean;
  criadoEm: string;
}

export interface ExercicioDomiciliar {
  id: string;
  pacienteId: string;
  titulo: string;
  orientacoes: string;
  frequencia: string;
  videoUrl?: string;
  pontos: number;
  feito: boolean;
  feitoEm: string | null;
  isDemo: boolean;
  criadoEm: string;
}

export interface Recompensa {
  id: string;
  titulo: string;
  descricao: string;
  categoria: CategoriaRecompensa;
  custoPontos: number;
  disponivel: boolean;
  estoque: number | null;
  isDemo: boolean;
  criadoEm: string;
}

export interface Resgate {
  id: string;
  pacienteId: string;
  pacienteNome: string;
  recompensaId: string;
  recompensaTitulo: string;
  pontosGastos: number;
  status: StatusResgate;
  data: string;
  entregueEm: string | null;
  isDemo: boolean;
}

export interface ExtratoPonto {
  id: string;
  pacienteId: string;
  tipo: TipoExtrato;
  categoria: CategoriaExtrato;
  descricao: string;
  pontos: number;
  referenciaId?: string;
  data: string;
  isDemo: boolean;
}

export interface ComunidadeEvento {
  id: string;
  titulo: string;
  tipo: TipoComunidade;
  dataHora: string;
  local: string;
  descricao: string;
  ativo: boolean;
  participantesIds: string[];
  isDemo: boolean;
  criadoEm: string;
}

export interface ConfigClinica {
  nomeClinica: string;
  fisioterapeutaResponsavel: string;
  metaMensalSessoes: number;
  metaMensalReceita: number;
  atualizadoEm: string;
}
