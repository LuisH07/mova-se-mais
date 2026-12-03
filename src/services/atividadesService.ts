import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  runTransaction,
  where,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
  CategoriaMeta,
  ExercicioDomiciliar,
  MetaTerapeutica,
} from '@/types/models';

export function subscribeExerciciosPaciente(
  pacienteId: string,
  onChange: (items: ExercicioDomiciliar[]) => void
) {
  const q = query(collection(db, 'exercicios'), where('pacienteId', '==', pacienteId));
  return onSnapshot(q, (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ExercicioDomiciliar, 'id'>) }))
      .sort((a, b) => Number(a.feito) - Number(b.feito) || (b.criadoEm || '').localeCompare(a.criadoEm || ''));
    onChange(list);
  });
}

export function subscribeMetasPaciente(
  pacienteId: string,
  onChange: (items: MetaTerapeutica[]) => void
) {
  const q = query(collection(db, 'metas'), where('pacienteId', '==', pacienteId));
  return onSnapshot(q, (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<MetaTerapeutica, 'id'>) }))
      .sort((a, b) => Number(a.concluida) - Number(b.concluida) || (b.criadoEm || '').localeCompare(a.criadoEm || ''));
    onChange(list);
  });
}

export async function criarExercicio(input: {
  pacienteId: string;
  titulo: string;
  orientacoes: string;
  frequencia: string;
  videoUrl?: string;
  pontos: number;
}) {
  const now = new Date().toISOString();
  await addDoc(collection(db, 'exercicios'), {
    pacienteId: input.pacienteId,
    titulo: input.titulo.trim(),
    orientacoes: input.orientacoes.trim(),
    frequencia: input.frequencia.trim() || '1x ao dia',
    videoUrl: input.videoUrl?.trim() || '',
    pontos: Math.max(1, Number(input.pontos) || 15),
    feito: false,
    feitoEm: null,
    isDemo: true,
    criadoEm: now,
  });
}

export async function excluirExercicio(exercicioId: string) {
  await deleteDoc(doc(db, 'exercicios', exercicioId));
}

export async function concluirExercicio(exercicioId: string) {
  await runTransaction(db, async (tx) => {
    const exRef = doc(db, 'exercicios', exercicioId);
    const exSnap = await tx.get(exRef);
    if (!exSnap.exists()) {
      throw new Error('Exercício não encontrado.');
    }
    const ex = exSnap.data() as Omit<ExercicioDomiciliar, 'id'>;
    if (ex.feito) {
      throw new Error('Este exercício já foi concluído.');
    }

    const pacienteRef = doc(db, 'pacientes', ex.pacienteId);
    const pacienteSnap = await tx.get(pacienteRef);
    if (!pacienteSnap.exists()) {
      throw new Error('Paciente não encontrado.');
    }

    const saldoAtual = Number(pacienteSnap.data().pontosSaldo ?? 0);
    const pontos = Number(ex.pontos ?? 15);
    const now = new Date().toISOString();

    tx.update(exRef, {
      feito: true,
      feitoEm: now,
    });

    tx.update(pacienteRef, {
      pontosSaldo: saldoAtual + pontos,
      atualizadoEm: now,
    });

    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId: ex.pacienteId,
      tipo: 'ganho',
      categoria: 'exercicio',
      descricao: `Exercício em casa: ${ex.titulo}`,
      pontos,
      referenciaId: exercicioId,
      data: now,
      isDemo: true,
    });
  });
}

export async function criarMeta(input: {
  pacienteId: string;
  titulo: string;
  descricao: string;
  categoria?: CategoriaMeta;
  semanaReferencia?: number;
  pontos: number;
}) {
  const now = new Date().toISOString();
  await addDoc(collection(db, 'metas'), {
    pacienteId: input.pacienteId,
    titulo: input.titulo.trim(),
    descricao: input.descricao.trim(),
    categoria: input.categoria ?? 'meta',
    semanaReferencia: input.semanaReferencia ?? 1,
    pontos: Math.max(1, Number(input.pontos) || 30),
    concluida: false,
    concluidaEm: null,
    isDemo: true,
    criadoEm: now,
  });
}

export async function excluirMeta(metaId: string) {
  await deleteDoc(doc(db, 'metas', metaId));
}

export async function concluirMeta(metaId: string) {
  await runTransaction(db, async (tx) => {
    const metaRef = doc(db, 'metas', metaId);
    const metaSnap = await tx.get(metaRef);
    if (!metaSnap.exists()) {
      throw new Error('Meta não encontrada.');
    }
    const meta = metaSnap.data() as Omit<MetaTerapeutica, 'id'>;
    if (meta.concluida) {
      throw new Error('Esta meta já foi concluída.');
    }

    const pacienteRef = doc(db, 'pacientes', meta.pacienteId);
    const pacienteSnap = await tx.get(pacienteRef);
    if (!pacienteSnap.exists()) {
      throw new Error('Paciente não encontrado.');
    }

    const saldoAtual = Number(pacienteSnap.data().pontosSaldo ?? 0);
    const pontos = Number(meta.pontos ?? 30);
    const now = new Date().toISOString();

    tx.update(metaRef, {
      concluida: true,
      concluidaEm: now,
    });

    tx.update(pacienteRef, {
      pontosSaldo: saldoAtual + pontos,
      atualizadoEm: now,
    });

    const extratoRef = doc(collection(db, 'extrato_pontos'));
    tx.set(extratoRef, {
      pacienteId: meta.pacienteId,
      tipo: 'ganho',
      categoria: meta.categoria || 'meta',
      descricao: `Meta cumprida: ${meta.titulo}`,
      pontos,
      referenciaId: metaId,
      data: now,
      isDemo: true,
    });
  });
}
