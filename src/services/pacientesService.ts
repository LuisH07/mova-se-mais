import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { CLINICA_INFO, ETAPAS_TRATAMENTO, PONTOS_PADRAO } from '@/constants/clinica';
import {
  AvaliacaoFuncionalDados,
  FaixaEtaria,
  FichaAvaliacao,
  ModalidadeAtendimento,
  Paciente,
} from '@/types/models';

export function subscribePacientes(onChange: (items: Paciente[]) => void) {
  return onSnapshot(collection(db, 'pacientes'), (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Paciente, 'id'>) }))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    onChange(list);
  });
}

export function subscribePacienteById(
  pacienteId: string,
  onChange: (paciente: Paciente | null) => void
) {
  return onSnapshot(doc(db, 'pacientes', pacienteId), (snap) => {
    if (!snap.exists()) {
      onChange(null);
      return;
    }
    onChange({ id: snap.id, ...(snap.data() as Omit<Paciente, 'id'>) });
  });
}

export async function criarPaciente(input: {
  nome: string;
  idade: number;
  faixaEtaria: FaixaEtaria;
  telefone: string;
  modalidadePrincipal: ModalidadeAtendimento;
  etapaAtual?: string;
  semanaAtual?: number;
}) {
  const now = new Date().toISOString();
  const payload: Omit<Paciente, 'id'> = {
    nome: input.nome.trim(),
    idade: input.idade,
    faixaEtaria: input.faixaEtaria,
    telefone: input.telefone.trim(),
    modalidadePrincipal: input.modalidadePrincipal,
    ativo: true,
    pontosSaldo: 0,
    etapaAtual: input.etapaAtual || ETAPAS_TRATAMENTO[0],
    semanaAtual: input.semanaAtual || 1,
    isDemo: true,
    criadoEm: now,
    atualizadoEm: now,
  };
  const ref = await addDoc(collection(db, 'pacientes'), payload);

  // Cria ficha inicial vazia vinculada ao paciente
  await setDoc(doc(db, 'fichas_avaliacao', ref.id), {
    pacienteId: ref.id,
    queixaPrincipal: '',
    historico: '',
    avaliacaoFuncional: {
      mobilidade: '',
      dorEscala: 0,
      limitacoes: '',
      observacoes: '',
    },
    objetivos: '',
    ultimaAvaliacaoEm: now,
    atualizadoPor: CLINICA_INFO.fisioterapeutaResponsavel,
    isDemo: true,
  });

  return ref.id;
}

export async function atualizarPaciente(
  pacienteId: string,
  updates: Partial<
    Pick<
      Paciente,
      'nome' | 'idade' | 'faixaEtaria' | 'telefone' | 'modalidadePrincipal' | 'ativo' | 'etapaAtual' | 'semanaAtual'
    >
  >
) {
  await updateDoc(doc(db, 'pacientes', pacienteId), {
    ...updates,
    atualizadoEm: new Date().toISOString(),
  });
}

export function subscribeFichaAvaliacao(
  pacienteId: string,
  onChange: (ficha: FichaAvaliacao | null) => void
) {
  return onSnapshot(doc(db, 'fichas_avaliacao', pacienteId), (snap) => {
    if (!snap.exists()) {
      onChange(null);
      return;
    }
    onChange({ id: snap.id, ...(snap.data() as Omit<FichaAvaliacao, 'id'>) });
  });
}

export async function salvarFichaAvaliacao(
  pacienteId: string,
  dados: {
    queixaPrincipal: string;
    historico: string;
    avaliacaoFuncional: AvaliacaoFuncionalDados;
    objetivos: string;
    atualizadoPor?: string;
  }
) {
  const now = new Date().toISOString();
  await setDoc(
    doc(db, 'fichas_avaliacao', pacienteId),
    {
      pacienteId,
      queixaPrincipal: dados.queixaPrincipal.trim(),
      historico: dados.historico.trim(),
      avaliacaoFuncional: {
        mobilidade: dados.avaliacaoFuncional.mobilidade.trim(),
        dorEscala: Math.min(10, Math.max(0, Number(dados.avaliacaoFuncional.dorEscala) || 0)),
        limitacoes: dados.avaliacaoFuncional.limitacoes.trim(),
        observacoes: dados.avaliacaoFuncional.observacoes.trim(),
      },
      objetivos: dados.objetivos.trim(),
      ultimaAvaliacaoEm: now,
      atualizadoPor: dados.atualizadoPor || CLINICA_INFO.fisioterapeutaResponsavel,
      isDemo: true,
    },
    { merge: true }
  );
}

export async function registrarAvaliacaoFuncionalComPontos(pacienteId: string) {
  const pontos = PONTOS_PADRAO.avaliacao_funcional;
  await runTransaction(db, async (tx) => {
    const pacienteRef = doc(db, 'pacientes', pacienteId);
    const fichaRef = doc(db, 'fichas_avaliacao', pacienteId);
    const pacienteSnap = await tx.get(pacienteRef);
    if (!pacienteSnap.exists()) {
      throw new Error('Paciente não encontrado.');
    }
    const saldoAtual = Number(pacienteSnap.data().pontosSaldo ?? 0);
    const now = new Date().toISOString();

    tx.update(pacienteRef, {
      pontosSaldo: saldoAtual + pontos,
      atualizadoEm: now,
    });
    tx.set(
      fichaRef,
      {
        pacienteId,
        ultimaAvaliacaoEm: now,
        atualizadoPor: CLINICA_INFO.fisioterapeutaResponsavel,
        isDemo: true,
      },
      { merge: true }
    );
    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId,
      tipo: 'ganho',
      categoria: 'avaliacao_funcional',
      descricao: 'Participação em avaliação funcional',
      pontos,
      data: now,
      isDemo: true,
    });
  });
}

export async function concluirSemanaTratamento(pacienteId: string) {
  const pontos = PONTOS_PADRAO.semana_concluida;
  await runTransaction(db, async (tx) => {
    const pacienteRef = doc(db, 'pacientes', pacienteId);
    const pacienteSnap = await tx.get(pacienteRef);
    if (!pacienteSnap.exists()) {
      throw new Error('Paciente não encontrado.');
    }
    const data = pacienteSnap.data();
    const saldoAtual = Number(data.pontosSaldo ?? 0);
    const semanaAtual = Number(data.semanaAtual ?? 1);
    const now = new Date().toISOString();

    tx.update(pacienteRef, {
      semanaAtual: semanaAtual + 1,
      pontosSaldo: saldoAtual + pontos,
      atualizadoEm: now,
    });

    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId,
      tipo: 'ganho',
      categoria: 'semana_concluida',
      descricao: `Conclusão da Semana ${semanaAtual} de tratamento`,
      pontos,
      data: now,
      isDemo: true,
    });
  });
}

export async function avancarEtapaTratamento(pacienteId: string, novaEtapa: string) {
  const pontos = PONTOS_PADRAO.etapa_alcancada;
  await runTransaction(db, async (tx) => {
    const pacienteRef = doc(db, 'pacientes', pacienteId);
    const pacienteSnap = await tx.get(pacienteRef);
    if (!pacienteSnap.exists()) {
      throw new Error('Paciente não encontrado.');
    }
    const saldoAtual = Number(pacienteSnap.data().pontosSaldo ?? 0);
    const now = new Date().toISOString();

    tx.update(pacienteRef, {
      etapaAtual: novaEtapa.trim(),
      pontosSaldo: saldoAtual + pontos,
      atualizadoEm: now,
    });

    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId,
      tipo: 'ganho',
      categoria: 'etapa_alcancada',
      descricao: `Alcance da etapa: ${novaEtapa.trim()}`,
      pontos,
      data: now,
      isDemo: true,
    });
  });
}
