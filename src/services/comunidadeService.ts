import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { ComunidadeEvento, TipoComunidade } from '@/types/models';

export function subscribeComunidadeEventos(onChange: (items: ComunidadeEvento[]) => void) {
  return onSnapshot(collection(db, 'comunidade_eventos'), (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ComunidadeEvento, 'id'>) }))
      .sort((a, b) => (a.dataHora || '').localeCompare(b.dataHora || ''));
    onChange(list);
  });
}

export async function criarComunidadeEvento(input: {
  titulo: string;
  tipo: TipoComunidade;
  dataHora: string;
  local: string;
  descricao: string;
}) {
  const now = new Date().toISOString();
  await addDoc(collection(db, 'comunidade_eventos'), {
    titulo: input.titulo.trim(),
    tipo: input.tipo,
    dataHora: input.dataHora,
    local: input.local.trim(),
    descricao: input.descricao.trim(),
    ativo: true,
    participantesIds: [],
    isDemo: true,
    criadoEm: now,
  });
}

export async function alternarStatusEvento(eventoId: string, ativo: boolean) {
  await updateDoc(doc(db, 'comunidade_eventos', eventoId), { ativo });
}

export async function excluirComunidadeEvento(eventoId: string) {
  await deleteDoc(doc(db, 'comunidade_eventos', eventoId));
}

export async function alternarParticipacaoEvento(
  eventoId: string,
  pacienteId: string,
  jaInscrito: boolean
) {
  await updateDoc(doc(db, 'comunidade_eventos', eventoId), {
    participantesIds: jaInscrito ? arrayRemove(pacienteId) : arrayUnion(pacienteId),
  });
}
