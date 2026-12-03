import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  where,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { CategoriaExtrato, ExtratoPonto } from '@/types/models';

export function subscribeExtratoPaciente(
  pacienteId: string,
  onChange: (items: ExtratoPonto[]) => void
) {
  const q = query(
    collection(db, 'extrato_pontos'),
    where('pacienteId', '==', pacienteId)
  );
  return onSnapshot(q, (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ExtratoPonto, 'id'>) }))
      .sort((a, b) => (b.data || '').localeCompare(a.data || ''));
    onChange(list);
  });
}

export function subscribeTodoExtrato(onChange: (items: ExtratoPonto[]) => void) {
  return onSnapshot(collection(db, 'extrato_pontos'), (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ExtratoPonto, 'id'>) }))
      .sort((a, b) => (b.data || '').localeCompare(a.data || ''));
    onChange(list);
  });
}

export async function creditarPontosAvulso(params: {
  pacienteId: string;
  categoria: Exclude<CategoriaExtrato, 'resgate'>;
  descricao: string;
  pontos: number;
  referenciaId?: string;
  isDemo?: boolean;
}) {
  const { pacienteId, categoria, descricao, pontos, referenciaId, isDemo = true } = params;
  if (pontos <= 0) {
    throw new Error('A pontuação deve ser maior que zero.');
  }

  await runTransaction(db, async (tx) => {
    const pacienteRef = doc(db, 'pacientes', pacienteId);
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

    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId,
      tipo: 'ganho',
      categoria,
      descricao,
      pontos,
      referenciaId: referenciaId ?? null,
      data: now,
      isDemo,
    });
  });
}
