import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
  CLINICA_INFO,
  DEMO_IDS,
  ETAPAS_TRATAMENTO,
  PONTOS_PADRAO,
  SERVICOS_POR_CODIGO,
} from '@/constants/clinica';

const DEMO_COLLECTIONS = [
  'users',
  'pacientes',
  'fichas_avaliacao',
  'evolucoes',
  'agenda',
  'metas',
  'exercicios',
  'recompensas',
  'resgates',
  'extrato_pontos',
  'comunidade_eventos',
] as const;

function offsetIso(days: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export async function ensureDemoSeed(): Promise<boolean> {
  const sentinelRef = doc(db, 'pacientes', DEMO_IDS.pacientePrincipal);
  const snap = await getDoc(sentinelRef);
  if (snap.exists()) {
    return false;
  }
  await seedDemoData();
  return true;
}

export async function resetDemoData(): Promise<void> {
  for (const colName of DEMO_COLLECTIONS) {
    const q = query(collection(db, colName), where('isDemo', '==', true));
    const snap = await getDocs(q);
    if (!snap.empty) {
      let batch = writeBatch(db);
      let count = 0;
      for (const d of snap.docs) {
        batch.delete(d.ref);
        count += 1;
        if (count >= 400) {
          await batch.commit();
          batch = writeBatch(db);
          count = 0;
        }
      }
      if (count > 0) {
        await batch.commit();
      }
    }
  }
  await seedDemoData();
}

export async function seedDemoData(): Promise<void> {
  const now = new Date().toISOString();
  const batch = writeBatch(db);

  // Config gerencial da clínica
  batch.set(doc(db, 'config_clinica', 'referencia'), {
    nomeClinica: CLINICA_INFO.nome,
    fisioterapeutaResponsavel: CLINICA_INFO.fisioterapeutaResponsavel,
    metaMensalSessoes: 80,
    metaMensalReceita: 8000,
    atualizadoEm: now,
  });

  // Usuários demo
  batch.set(doc(db, 'users', DEMO_IDS.fisioUid), {
    uid: DEMO_IDS.fisioUid,
    nome: CLINICA_INFO.fisioterapeutaResponsavel,
    email: 'fisio.demo@movasemais.com',
    role: 'fisioterapeuta',
    isDemo: true,
    criadoEm: now,
  });

  batch.set(doc(db, 'users', DEMO_IDS.pacienteUid), {
    uid: DEMO_IDS.pacienteUid,
    nome: 'Maria Clara Silva',
    email: 'paciente.demo@movasemais.com',
    role: 'paciente',
    pacienteId: DEMO_IDS.pacientePrincipal,
    isDemo: true,
    criadoEm: now,
  });

  // Pacientes (Adulto, Criança e Idoso)
  batch.set(doc(db, 'pacientes', DEMO_IDS.pacientePrincipal), {
    nome: 'Maria Clara Silva',
    idade: 34,
    faixaEtaria: 'adulto',
    telefone: '(82) 99812-3401',
    modalidadePrincipal: 'Ortopédica e traumatológica',
    ativo: true,
    pontosSaldo: 190,
    etapaAtual: ETAPAS_TRATAMENTO[1],
    semanaAtual: 3,
    isDemo: true,
    criadoEm: offsetIso(-21, 9),
    atualizadoEm: now,
  });

  batch.set(doc(db, 'pacientes', DEMO_IDS.pacienteCrianca), {
    nome: 'Lucas Oliveira',
    idade: 9,
    faixaEtaria: 'crianca',
    telefone: '(82) 99744-8820',
    modalidadePrincipal: 'Neurológica',
    ativo: true,
    pontosSaldo: 90,
    etapaAtual: ETAPAS_TRATAMENTO[0],
    semanaAtual: 2,
    isDemo: true,
    criadoEm: offsetIso(-14, 14),
    atualizadoEm: now,
  });

  batch.set(doc(db, 'pacientes', DEMO_IDS.pacienteIdoso), {
    nome: 'Antônio Pereira',
    idade: 72,
    faixaEtaria: 'idoso',
    telefone: '(82) 99610-5519',
    modalidadePrincipal: 'Geriátrica',
    ativo: true,
    pontosSaldo: 240,
    etapaAtual: ETAPAS_TRATAMENTO[2],
    semanaAtual: 5,
    isDemo: true,
    criadoEm: offsetIso(-35, 10),
    atualizadoEm: now,
  });

  // Fichas de avaliação digital
  batch.set(doc(db, 'fichas_avaliacao', DEMO_IDS.pacientePrincipal), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    queixaPrincipal: 'Dor lombar mecânica e rigidez ao permanecer sentada por longos períodos.',
    historico: 'Rotina de escritório (8h/dia), sem cirurgias prévias. Retomando atividade física.',
    avaliacaoFuncional: {
      mobilidade: 'Flexão de tronco reduzida em fase final; boa amplitude de quadril.',
      dorEscala: 4,
      limitacoes: 'Desconforto ao subir escadas carregando peso e ao final do expediente.',
      observacoes: 'Excelente engajamento na rotina domiciliar orientada.',
    },
    objetivos: 'Reduzir quadro álgico para 0-1/10, fortalecer core e retomar caminhadas de 40 min.',
    ultimaAvaliacaoEm: offsetIso(-10, 10),
    atualizadoPor: CLINICA_INFO.fisioterapeutaResponsavel,
    isDemo: true,
  });

  batch.set(doc(db, 'fichas_avaliacao', DEMO_IDS.pacienteCrianca), {
    pacienteId: DEMO_IDS.pacienteCrianca,
    queixaPrincipal: 'Déficit leve de equilíbrio dinâmico e coordenação motora grossa.',
    historico: 'Acompanhamento pediátrico regular com participação ativa dos pais nas sessões.',
    avaliacaoFuncional: {
      mobilidade: 'Boa amplitude articular global; leve instabilidade em apoio unipodal.',
      dorEscala: 0,
      limitacoes: 'Dificuldade em atividades recreativas de salto e mudança rápida de direção.',
      observacoes: 'Responde muito bem a circuitos lúdicos e metas semanais.',
    },
    objetivos: 'Aprimorar controle postural, equilíbrio unipodal e confiança nas brincadeiras.',
    ultimaAvaliacaoEm: offsetIso(-7, 15),
    atualizadoPor: CLINICA_INFO.fisioterapeutaResponsavel,
    isDemo: true,
  });

  batch.set(doc(db, 'fichas_avaliacao', DEMO_IDS.pacienteIdoso), {
    pacienteId: DEMO_IDS.pacienteIdoso,
    queixaPrincipal: 'Fraqueza em membros inferiores e receio de quedas em pisos irregulares.',
    historico: 'Hipertensão controlada. Busca manter independência nas atividades diárias.',
    avaliacaoFuncional: {
      mobilidade: 'Marcha independente em velocidade moderada; leve rigidez matinal em joelhos.',
      dorEscala: 2,
      limitacoes: 'Necessita apoio leve de mãos ao levantar de cadeiras baixas.',
      observacoes: 'Boa resposta ao treino funcional de sentar-levantar e equilíbrio.',
    },
    objetivos: 'Aumentar força de membros inferiores, prevenir quedas e ampliar autonomia diária.',
    ultimaAvaliacaoEm: offsetIso(-5, 9),
    atualizadoPor: CLINICA_INFO.fisioterapeutaResponsavel,
    isDemo: true,
  });

  // Evoluções (2 validadas + 1 rascunho em revisão)
  batch.set(doc(db, 'evolucoes', 'demo_evo_1'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    pacienteNome: 'Maria Clara Silva',
    data: offsetIso(-12, 11),
    textoClinico: 'Realizada mobilização lombar suave, liberação miofascial e ativação de transverso do abdome. Paciente relatou alívio imediato após a sessão.',
    resumoPaciente: 'Ótima resposta aos exercícios de mobilidade e ativação abdominal. Mantenha os alongamentos diários em casa.',
    status: 'validada',
    validada: true,
    validadaEm: offsetIso(-12, 12),
    validadaPor: CLINICA_INFO.fisioterapeutaResponsavel,
    isDemo: true,
    criadoEm: offsetIso(-12, 11),
  });

  batch.set(doc(db, 'evolucoes', 'demo_evo_2'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    pacienteNome: 'Maria Clara Silva',
    data: offsetIso(-4, 11),
    textoClinico: 'Progressão para ponte bipodal com sustentação e estabilização escapular com faixa elástica leve. Dor reduzida para 2/10.',
    resumoPaciente: 'Evolução consistente na força do core e redução da dor lombar. Avançamos para exercícios com faixa elástica.',
    status: 'validada',
    validada: true,
    validadaEm: offsetIso(-4, 12),
    validadaPor: CLINICA_INFO.fisioterapeutaResponsavel,
    isDemo: true,
    criadoEm: offsetIso(-4, 11),
  });

  batch.set(doc(db, 'evolucoes', 'demo_evo_3'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    pacienteNome: 'Maria Clara Silva',
    data: offsetIso(-1, 16),
    textoClinico: 'Rascunho em revisão: treino funcional de agachamento assistido e mobilidade torácica sem queixas álgicas durante execução.',
    resumoPaciente: 'Sessão sem dor durante o agachamento assistido. Revisar orientações da semana 4 antes de liberar.',
    status: 'rascunho',
    validada: false,
    validadaEm: null,
    validadaPor: null,
    isDemo: true,
    criadoEm: offsetIso(-1, 16),
  });

  // Agenda cobrindo todos os 5 serviços/preços e 5 modalidades
  batch.set(doc(db, 'agenda', 'demo_sessao_1'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    pacienteNome: 'Maria Clara Silva',
    dataHora: offsetIso(-10, 10),
    servicoCodigo: 'avaliacao',
    servicoNome: SERVICOS_POR_CODIGO.avaliacao.nome,
    valorReferencia: SERVICOS_POR_CODIGO.avaliacao.valorReferencia,
    modalidade: 'Ortopédica e traumatológica',
    pacoteSessaoRef: '',
    status: 'compareceu',
    compareceu: true,
    pontosComparecimento: PONTOS_PADRAO.comparecimento,
    pontosCreditados: true,
    observacoes: 'Avaliação funcional inicial concluída.',
    isDemo: true,
    criadoEm: offsetIso(-15, 9),
  });

  batch.set(doc(db, 'agenda', 'demo_sessao_2'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    pacienteNome: 'Maria Clara Silva',
    dataHora: offsetIso(1, 10),
    servicoCodigo: 'pacote_8_sessoes',
    servicoNome: SERVICOS_POR_CODIGO.pacote_8_sessoes.nome,
    valorReferencia: SERVICOS_POR_CODIGO.pacote_8_sessoes.valorReferencia,
    modalidade: 'Ortopédica e traumatológica',
    pacoteSessaoRef: '3/8',
    status: 'agendada',
    compareceu: false,
    pontosComparecimento: PONTOS_PADRAO.comparecimento,
    pontosCreditados: false,
    observacoes: 'Sessão 3 do pacote de fortalecimento lombar.',
    isDemo: true,
    criadoEm: offsetIso(-2, 10),
  });

  batch.set(doc(db, 'agenda', 'demo_sessao_3'), {
    pacienteId: DEMO_IDS.pacienteCrianca,
    pacienteNome: 'Lucas Oliveira',
    dataHora: offsetIso(1, 15),
    servicoCodigo: 'sessao_individual',
    servicoNome: SERVICOS_POR_CODIGO.sessao_individual.nome,
    valorReferencia: SERVICOS_POR_CODIGO.sessao_individual.valorReferencia,
    modalidade: 'Neurológica',
    pacoteSessaoRef: '',
    status: 'agendada',
    compareceu: false,
    pontosComparecimento: PONTOS_PADRAO.comparecimento,
    pontosCreditados: false,
    observacoes: 'Circuito motor de equilíbrio e coordenação.',
    isDemo: true,
    criadoEm: offsetIso(-2, 11),
  });

  batch.set(doc(db, 'agenda', 'demo_sessao_4'), {
    pacienteId: DEMO_IDS.pacienteIdoso,
    pacienteNome: 'Antônio Pereira',
    dataHora: offsetIso(2, 9),
    servicoCodigo: 'domiciliar',
    servicoNome: SERVICOS_POR_CODIGO.domiciliar.nome,
    valorReferencia: SERVICOS_POR_CODIGO.domiciliar.valorReferencia,
    modalidade: 'Atendimento domiciliar',
    pacoteSessaoRef: '',
    status: 'agendada',
    compareceu: false,
    pontosComparecimento: PONTOS_PADRAO.comparecimento,
    pontosCreditados: false,
    observacoes: 'Treino de marcha segura e adaptação de ambiente domiciliar.',
    isDemo: true,
    criadoEm: offsetIso(-1, 8),
  });

  batch.set(doc(db, 'agenda', 'demo_sessao_5'), {
    pacienteId: DEMO_IDS.pacienteIdoso,
    pacienteNome: 'Antônio Pereira',
    dataHora: offsetIso(-3, 8),
    servicoCodigo: 'grupo_funcional',
    servicoNome: SERVICOS_POR_CODIGO.grupo_funcional.nome,
    valorReferencia: SERVICOS_POR_CODIGO.grupo_funcional.valorReferencia,
    modalidade: 'Preventiva e funcional',
    pacoteSessaoRef: '',
    status: 'compareceu',
    compareceu: true,
    pontosComparecimento: PONTOS_PADRAO.comparecimento,
    pontosCreditados: true,
    observacoes: 'Participou do grupo funcional matinal com ótimo desempenho.',
    isDemo: true,
    criadoEm: offsetIso(-6, 8),
  });

  // Exercícios domiciliares
  batch.set(doc(db, 'exercicios', 'demo_ex_1'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    titulo: 'Ponte de Glúteos com Sustentação',
    orientacoes: 'Deitada de costas com joelhos flexionados, eleve o quadril contraindo abdome e glúteos. Realize 3 séries de 12 repetições sustentando 3 segundos no topo.',
    frequencia: '1x ao dia (5x na semana)',
    videoUrl: 'https://www.youtube.com/results?search_query=exercicio+ponte+gluteo+fisioterapia',
    pontos: 15,
    feito: false,
    feitoEm: null,
    isDemo: true,
    criadoEm: offsetIso(-3, 10),
  });

  batch.set(doc(db, 'exercicios', 'demo_ex_2'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    titulo: 'Mobilidade Torácica em Quatro Apoios (Gato-Camelo)',
    orientacoes: 'Alterne lentamente flexão e extensão da coluna sincronizando com a respiração. Faça 2 séries de 10 movimentos suaves, sem forçar dor.',
    frequencia: 'Manhã e noite',
    videoUrl: 'https://www.youtube.com/results?search_query=mobilidade+coluna+gato+camelo+fisioterapia',
    pontos: 15,
    feito: false,
    feitoEm: null,
    isDemo: true,
    criadoEm: offsetIso(-3, 11),
  });

  batch.set(doc(db, 'exercicios', 'demo_ex_3'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    titulo: 'Alongamento de Cadeia Posterior na Parede',
    orientacoes: 'Mantenha o alongamento por 30 segundos em cada lado com respiração calma. Repita 3 vezes.',
    frequencia: 'Após o expediente',
    videoUrl: '',
    pontos: 20,
    feito: true,
    feitoEm: offsetIso(-1, 19),
    isDemo: true,
    criadoEm: offsetIso(-5, 9),
  });

  // Metas terapêuticas
  batch.set(doc(db, 'metas', 'demo_meta_1'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    titulo: 'Realizar pausas ativas no trabalho por 5 dias',
    descricao: 'Levantar e movimentar a coluna por 3 minutos a cada 2 horas de trabalho sentado.',
    categoria: 'meta',
    semanaReferencia: 3,
    pontos: 30,
    concluida: false,
    concluidaEm: null,
    isDemo: true,
    criadoEm: offsetIso(-3, 9),
  });

  batch.set(doc(db, 'metas', 'demo_meta_2'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    titulo: 'Completar caminhada leve de 25 minutos 2x na semana',
    descricao: 'Caminhada em terreno plano com calçado confortável mantendo ritmo leve.',
    categoria: 'meta',
    semanaReferencia: 3,
    pontos: 35,
    concluida: false,
    concluidaEm: null,
    isDemo: true,
    criadoEm: offsetIso(-2, 9),
  });

  batch.set(doc(db, 'metas', 'demo_meta_3'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    titulo: 'Concluir rotina básica de mobilidade da Semana 2',
    descricao: 'Cumprir ao menos 4 dias da ficha domiciliar orientada pela fisioterapeuta.',
    categoria: 'meta',
    semanaReferencia: 2,
    pontos: 40,
    concluida: true,
    concluidaEm: offsetIso(-4, 18),
    isDemo: true,
    criadoEm: offsetIso(-10, 9),
  });

  // Catálogo de Recompensas (alinhado ao documento de empreendedorismo)
  batch.set(doc(db, 'recompensas', 'demo_rec_1'), {
    titulo: 'Brinde Personalizado MOVA-SE+',
    descricao: 'Squeeze ou necessaire exclusiva da clínica MOVA-SE+ para acompanhar sua rotina.',
    categoria: 'brinde',
    custoPontos: 100,
    disponivel: true,
    estoque: 20,
    isDemo: true,
    criadoEm: offsetIso(-20, 9),
  });

  batch.set(doc(db, 'recompensas', 'demo_rec_2'), {
    titulo: 'Faixa Elástica Terapêutica',
    descricao: 'Faixa elástica de resistência média para turbinar seus exercícios domiciliares.',
    categoria: 'acessorio',
    custoPontos: 180,
    disponivel: true,
    estoque: 12,
    isDemo: true,
    criadoEm: offsetIso(-20, 9),
  });

  batch.set(doc(db, 'recompensas', 'demo_rec_3'), {
    titulo: 'Desconto em Serviço Complementar (20%)',
    descricao: 'Desconto especial aplicável em avaliação complementar ou sessão avulsa na clínica.',
    categoria: 'desconto',
    custoPontos: 250,
    disponivel: true,
    estoque: null,
    isDemo: true,
    criadoEm: offsetIso(-20, 9),
  });

  batch.set(doc(db, 'recompensas', 'demo_rec_4'), {
    titulo: 'Sessão Funcional em Grupo Bonificada',
    descricao: '1 participação gratuita no Atendimento Funcional em Grupo da Comunidade MOVA-SE+.',
    categoria: 'grupo',
    custoPontos: 300,
    disponivel: true,
    estoque: 10,
    isDemo: true,
    criadoEm: offsetIso(-20, 9),
  });

  // Resgate inicial pendente de entrega (para testar controle da fisioterapeuta)
  batch.set(doc(db, 'resgates', 'demo_resgate_1'), {
    pacienteId: DEMO_IDS.pacienteIdoso,
    pacienteNome: 'Antônio Pereira',
    recompensaId: 'demo_rec_1',
    recompensaTitulo: 'Brinde Personalizado MOVA-SE+',
    pontosGastos: 100,
    status: 'solicitado',
    data: offsetIso(-1, 14),
    entregueEm: null,
    isDemo: true,
  });

  // Extrato coerente da Maria Clara (soma = 190 pts)
  batch.set(doc(db, 'extrato_pontos', 'demo_ext_1'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    tipo: 'ganho',
    categoria: 'avaliacao_funcional',
    descricao: 'Participação em avaliação funcional inicial',
    pontos: 40,
    data: offsetIso(-10, 10),
    isDemo: true,
  });

  batch.set(doc(db, 'extrato_pontos', 'demo_ext_2'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    tipo: 'ganho',
    categoria: 'comparecimento',
    descricao: 'Comparecimento: Avaliação fisioterapêutica (Ortopédica e traumatológica)',
    pontos: 30,
    referenciaId: 'demo_sessao_1',
    data: offsetIso(-10, 11),
    isDemo: true,
  });

  batch.set(doc(db, 'extrato_pontos', 'demo_ext_3'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    tipo: 'ganho',
    categoria: 'semana_concluida',
    descricao: 'Conclusão da Semana 2 de tratamento',
    pontos: 50,
    data: offsetIso(-5, 16),
    isDemo: true,
  });

  batch.set(doc(db, 'extrato_pontos', 'demo_ext_4'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    tipo: 'ganho',
    categoria: 'meta',
    descricao: 'Meta cumprida: Concluir rotina básica de mobilidade da Semana 2',
    pontos: 40,
    referenciaId: 'demo_meta_3',
    data: offsetIso(-4, 18),
    isDemo: true,
  });

  batch.set(doc(db, 'extrato_pontos', 'demo_ext_5'), {
    pacienteId: DEMO_IDS.pacientePrincipal,
    tipo: 'ganho',
    categoria: 'exercicio',
    descricao: 'Exercício em casa: Alongamento de Cadeia Posterior na Parede',
    pontos: 30,
    referenciaId: 'demo_ex_3',
    data: offsetIso(-1, 19),
    isDemo: true,
  });

  // Eventos / Campanhas da Comunidade MOVA-SE+
  batch.set(doc(db, 'comunidade_eventos', 'demo_com_1'), {
    titulo: 'Caminhada Preventiva MOVA-SE+',
    tipo: 'campanha',
    dataHora: offsetIso(5, 8),
    local: 'Parque Municipal — Ponto de Encontro Entrada Principal',
    descricao: 'Encontro aberto a pacientes e familiares com aquecimento guiado, orientações posturais e caminhada leve.',
    ativo: true,
    participantesIds: [DEMO_IDS.pacienteIdoso],
    isDemo: true,
    criadoEm: offsetIso(-6, 10),
  });

  batch.set(doc(db, 'comunidade_eventos', 'demo_com_2'), {
    titulo: 'Grupo Funcional: Mobilidade e Equilíbrio',
    tipo: 'grupo',
    dataHora: offsetIso(7, 17),
    local: 'Clínica MOVA-SE+ — Sala Funcional',
    descricao: 'Atendimento funcional em grupo (valor de referência R$ 45,00/pessoa) com foco em estabilidade e prevenção de lesões.',
    ativo: true,
    participantesIds: [DEMO_IDS.pacientePrincipal],
    isDemo: true,
    criadoEm: offsetIso(-4, 10),
  });

  await batch.commit();
}
