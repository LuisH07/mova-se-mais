import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  runTransaction,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { CategoriaRecompensa, Recompensa, Resgate } from '@/types/models';

export function subscribeRecompensas(onChange: (items: Recompensa[]) => void) {
  return onSnapshot(collection(db, 'recompensas'), (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Recompensa, 'id'>) }))
      .sort((a, b) => a.custoPontos - b.custoPontos);
    onChange(list);
  });
}

export function subscribeTodosResgates(onChange: (items: Resgate[]) => void) {
  return onSnapshot(collection(db, 'resgates'), (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Resgate, 'id'>) }))
      .sort((a, b) => (b.data || '').localeCompare(a.data || ''));
    onChange(list);
  });
}

export function subscribeResgatesPaciente(
  pacienteId: string,
  onChange: (items: Resgate[]) => void
) {
  const q = query(collection(db, 'resgates'), where('pacienteId', '==', pacienteId));
  return onSnapshot(q, (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Resgate, 'id'>) }))
      .sort((a, b) => (b.data || '').localeCompare(a.data || ''));
    onChange(list);
  });
}

export async function criarRecompensa(input: {
  titulo: string;
  descricao: string;
  categoria: CategoriaRecompensa;
  custoPontos: number;
  estoque: number | null;
}) {
  const now = new Date().toISOString();
  await addDoc(collection(db, 'recompensas'), {
    titulo: input.titulo.trim(),
    descricao: input.descricao.trim(),
    categoria: input.categoria,
    custoPontos: Math.max(1, Number(input.custoPontos) || 100),
    disponivel: true,
    estoque: input.estoque,
    isDemo: true,
    criadoEm: now,
  });
}

export async function alternarDisponibilidadeRecompensa(
  recompensaId: string,
  disponivel: boolean
) {
  await updateDoc(doc(db, 'recompensas', recompensaId), { disponivel });
}

export async function excluirRecompensa(recompensaId: string) {
  await deleteDoc(doc(db, 'recompensas', recompensaId));
}

export async function resgatarRecompensa(pacienteId: string, recompensaId: string) {
  await runTransaction(db, async (tx) => {
    const pacienteRef = doc(db, 'pacientes', pacienteId);
    const recompensaRef = doc(db, 'recompensas', recompensaId);

    const [pacienteSnap, recompensaSnap] = await Promise.all([
      tx.get(pacienteRef),
      tx.get(recompensaRef),
    ]);

    if (!pacienteSnap.exists()) {
      throw new Error('Paciente não encontrado.');
    }
    if (!recompensaSnap.exists()) {
      throw new Error('Recompensa não encontrada.');
    }

    const paciente = pacienteSnap.data();
    const recompensa = recompensaSnap.data() as Omit<Recompensa, 'id'>;

    if (!recompensa.disponivel) {
      throw new Error('Esta recompensa não está disponível no momento.');
    }
    if (recompensa.estoque !== null && recompensa.estoque <= 0) {
      throw new Error('Estoque esgotado para esta recompensa.');
    }

    const saldoAtual = Number(paciente.pontosSaldo ?? 0);
    const custo = Number(recompensa.custoPontos ?? 0);

    if (saldoAtual < custo) {
      throw new Error(
        `Saldo insuficiente. Você tem ${saldoAtual} pts e precisa de ${custo} pts.`
      );
    }

    const now = new Date().toISOString();

    tx.update(pacienteRef, {
      pontosSaldo: saldoAtual - custo,
      atualizadoEm: now,
    });

    if (recompensa.estoque !== null) {
      const novoEstoque = recompensa.estoque - 1;
      tx.update(recompensaRef, {
        estoque: novoEstoque,
        disponivel: novoEstoque > 0,
      });
    }

    const resgateRef = doc(collection(db, 'resgates'));
    tx.set(resgateRef, {
      pacienteId,
      pacienteNome: String(paciente.nome ?? 'Paciente'),
      recompensaId,
      recompensaTitulo: recompensa.titulo,
      pontosGastos: custo,
      status: 'solicitado',
      data: now,
      entregueEm: null,
      isDemo: true,
    });

    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId,
      tipo: 'resgate',
      categoria: 'resgate',
      descricao: `Resgate: ${recompensa.titulo}`,
      pontos: custo,
      referenciaId: resgateRef.id,
      data: now,
      isDemo: true,
    });
  });
}

export async function marcarResgateEntregue(resgateId: string) {
  await updateDoc(doc(db, 'resgates', resgateId), {
    status: 'entregue',
    entregueEm: new Date().toISOString(),
  });
}
