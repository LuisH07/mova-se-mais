import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { PONTOS_PADRAO, SERVICOS_POR_CODIGO } from '@/constants/clinica';
import {
  ModalidadeAtendimento,
  ServicoCodigo,
  SessaoAgenda,
  StatusAgenda,
} from '@/types/models';

export function subscribeAgendaClinica(onChange: (items: SessaoAgenda[]) => void) {
  return onSnapshot(collection(db, 'agenda'), (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SessaoAgenda, 'id'>) }))
      .sort((a, b) => (b.dataHora || '').localeCompare(a.dataHora || ''));
    onChange(list);
  });
}

export function subscribeAgendaPaciente(
  pacienteId: string,
  onChange: (items: SessaoAgenda[]) => void
) {
  const q = query(collection(db, 'agenda'), where('pacienteId', '==', pacienteId));
  return onSnapshot(q, (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SessaoAgenda, 'id'>) }))
      .sort((a, b) => (b.dataHora || '').localeCompare(a.dataHora || ''));
    onChange(list);
  });
}

export async function criarSessaoAgenda(input: {
  pacienteId: string;
  pacienteNome: string;
  dataHora: string;
  servicoCodigo: ServicoCodigo;
  modalidade: ModalidadeAtendimento;
  pacoteSessaoRef?: string;
  pontosComparecimento?: number;
  observacoes?: string;
}) {
  const servico = SERVICOS_POR_CODIGO[input.servicoCodigo];
  const now = new Date().toISOString();

  await addDoc(collection(db, 'agenda'), {
    pacienteId: input.pacienteId,
    pacienteNome: input.pacienteNome,
    dataHora: input.dataHora,
    servicoCodigo: servico.codigo,
    servicoNome: servico.nome,
    valorReferencia: servico.valorReferencia,
    modalidade: input.modalidade,
    pacoteSessaoRef: input.pacoteSessaoRef?.trim() || '',
    status: 'agendada' as StatusAgenda,
    compareceu: false,
    pontosComparecimento: input.pontosComparecimento ?? PONTOS_PADRAO.comparecimento,
    pontosCreditados: false,
    observacoes: input.observacoes?.trim() || '',
    isDemo: true,
    criadoEm: now,
  });
}

export async function confirmarComparecimentoSessao(sessaoId: string) {
  await runTransaction(db, async (tx) => {
    const sessaoRef = doc(db, 'agenda', sessaoId);
    const sessaoSnap = await tx.get(sessaoRef);
    if (!sessaoSnap.exists()) {
      throw new Error('Sessão não encontrada.');
    }
    const sessao = sessaoSnap.data() as Omit<SessaoAgenda, 'id'>;
    if (sessao.pontosCreditados || sessao.compareceu) {
      throw new Error('Comparecimento já confirmado para esta sessão.');
    }

    const pacienteRef = doc(db, 'pacientes', sessao.pacienteId);
    const pacienteSnap = await tx.get(pacienteRef);
    if (!pacienteSnap.exists()) {
      throw new Error('Paciente vinculado não encontrado.');
    }

    const saldoAtual = Number(pacienteSnap.data().pontosSaldo ?? 0);
    const pontos = Number(sessao.pontosComparecimento ?? PONTOS_PADRAO.comparecimento);
    const now = new Date().toISOString();

    tx.update(sessaoRef, {
      status: 'compareceu',
      compareceu: true,
      pontosCreditados: true,
    });

    tx.update(pacienteRef, {
      pontosSaldo: saldoAtual + pontos,
      atualizadoEm: now,
    });

    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId: sessao.pacienteId,
      tipo: 'ganho',
      categoria: 'comparecimento',
      descricao: `Comparecimento: ${sessao.servicoNome} (${sessao.modalidade})`,
      pontos,
      referenciaId: sessaoId,
      data: now,
      isDemo: true,
    });
  });
}

export async function atualizarStatusSessao(
  sessaoId: string,
  status: Extract<StatusAgenda, 'agendada' | 'falta' | 'cancelada'>
) {
  await updateDoc(doc(db, 'agenda', sessaoId), {
    status,
    compareceu: false,
  });
}
