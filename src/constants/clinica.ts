import {
  CategoriaRecompensa,
  FaixaEtaria,
  ModalidadeAtendimento,
  ServicoCodigo,
  TipoComunidade,
} from '@/types/models';

export const CLINICA_INFO = {
  nome: 'MOVA-SE+',
  slogan: 'Cada movimento conta!',
  fisioterapeutaResponsavel: 'Júlia Emanuely dos Santos Ramos',
  subtitulo: 'Empreendedorismo em Fisioterapia',
} as const;

export interface ServicoReferencia {
  codigo: ServicoCodigo;
  nome: string;
  valorReferencia: number;
  unidade: string;
  descricao: string;
}

export const SERVICOS_CLINICA: ServicoReferencia[] = [
  {
    codigo: 'avaliacao',
    nome: 'Avaliação fisioterapêutica',
    valorReferencia: 120,
    unidade: 'por avaliação',
    descricao: 'Avaliação funcional completa e plano terapêutico inicial.',
  },
  {
    codigo: 'sessao_individual',
    nome: 'Sessão individual de Fisioterapia',
    valorReferencia: 100,
    unidade: 'por sessão',
    descricao: 'Atendimento individualizado em clínica.',
  },
  {
    codigo: 'pacote_8_sessoes',
    nome: 'Pacote com 8 sessões',
    valorReferencia: 720,
    unidade: 'pacote (8 sessões)',
    descricao: 'Plano fechado com 8 atendimentos presenciais.',
  },
  {
    codigo: 'domiciliar',
    nome: 'Fisioterapia domiciliar',
    valorReferencia: 150,
    unidade: 'por atendimento',
    descricao: 'Atendimento fisioterapêutico na residência do paciente.',
  },
  {
    codigo: 'grupo_funcional',
    nome: 'Atendimento funcional em grupo',
    valorReferencia: 45,
    unidade: 'por pessoa',
    descricao: 'Treino funcional supervisionado em grupo reduzido.',
  },
];

export const SERVICOS_POR_CODIGO: Record<ServicoCodigo, ServicoReferencia> = SERVICOS_CLINICA.reduce(
  (acc, item) => {
    acc[item.codigo] = item;
    return acc;
  },
  {} as Record<ServicoCodigo, ServicoReferencia>
);

export const MODALIDADES_ATENDIMENTO: ModalidadeAtendimento[] = [
  'Ortopédica e traumatológica',
  'Neurológica',
  'Geriátrica',
  'Preventiva e funcional',
  'Atendimento domiciliar',
];

export const FAIXAS_ETARIAS: { value: FaixaEtaria; label: string }[] = [
  { value: 'crianca', label: 'Criança' },
  { value: 'adulto', label: 'Adulto' },
  { value: 'idoso', label: 'Idoso' },
];

export const PONTOS_PADRAO = {
  comparecimento: 30,
  exercicio: 15,
  meta: 30,
  avaliacao_funcional: 40,
  semana_concluida: 50,
  etapa_alcancada: 100,
} as const;

export const REGRAS_PONTUACAO = [
  {
    categoria: 'comparecimento',
    titulo: 'Comparecimento às sessões',
    pontos: `+${PONTOS_PADRAO.comparecimento} pts`,
    descricao: 'Creditado pela fisioterapeuta ao confirmar sua presença.',
  },
  {
    categoria: 'exercicio',
    titulo: 'Exercícios em casa',
    pontos: '+10 a +20 pts',
    descricao: 'Marque cada exercício domiciliar concluído no checklist.',
  },
  {
    categoria: 'meta',
    titulo: 'Cumprimento de metas',
    pontos: '+25 a +50 pts',
    descricao: 'Conclua as metas terapêuticas combinadas com a clínica.',
  },
  {
    categoria: 'avaliacao_funcional',
    titulo: 'Avaliações funcionais',
    pontos: `+${PONTOS_PADRAO.avaliacao_funcional} pts`,
    descricao: 'Participação nas avaliações e reavaliações funcionais.',
  },
  {
    categoria: 'semana_concluida',
    titulo: 'Conclusão de semanas',
    pontos: `+${PONTOS_PADRAO.semana_concluida} pts`,
    descricao: 'Registrado ao finalizar cada semana do seu plano.',
  },
  {
    categoria: 'etapa_alcancada',
    titulo: 'Alcance de etapas',
    pontos: `+${PONTOS_PADRAO.etapa_alcancada} pts`,
    descricao: 'Bônus especial ao avançar para uma nova etapa clínica.',
  },
] as const;

export const ETAPAS_TRATAMENTO = [
  'Etapa 1: Adaptação e Mobilidade',
  'Etapa 2: Fortalecimento',
  'Etapa 3: Autonomia Funcional',
  'Etapa 4: Prevenção e Manutenção',
] as const;

export const CATEGORIAS_RECOMPENSA: { value: CategoriaRecompensa; label: string }[] = [
  { value: 'brinde', label: 'Brinde personalizado' },
  { value: 'acessorio', label: 'Acessório / Faixa elástica' },
  { value: 'desconto', label: 'Desconto em serviço' },
  { value: 'grupo', label: 'Atividade em grupo' },
];

export const TIPOS_COMUNIDADE: { value: TipoComunidade; label: string }[] = [
  { value: 'evento', label: 'Evento' },
  { value: 'campanha', label: 'Campanha' },
  { value: 'grupo', label: 'Grupo funcional' },
];

export const DEMO_IDS = {
  pacientePrincipal: 'demo_paciente_maria',
  pacienteCrianca: 'demo_paciente_lucas',
  pacienteIdoso: 'demo_paciente_antonio',
  fisioUid: 'demo_fisio_julia',
  pacienteUid: 'demo_user_maria',
} as const;
