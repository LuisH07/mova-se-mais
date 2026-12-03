import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { CLINICA_INFO } from '@/constants/clinica';
import { Evolucao } from '@/types/models';

export function subscribeEvolucoesPaciente(
  pacienteId: string,
  somenteValidadas: boolean,
  onChange: (items: Evolucao[]) => void
) {
  const q = query(collection(db, 'evolucoes'), where('pacienteId', '==', pacienteId));
  return onSnapshot(q, (snap) => {
    const list = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Evolucao, 'id'>) }))
      .filter((item) => (somenteValidadas ? item.validada === true && item.status === 'validada' : true))
      .sort((a, b) => (b.data || b.criadoEm).localeCompare(a.data || a.criadoEm));
    onChange(list);
  });
}

export async function criarEvolucaoRascunho(input: {
  pacienteId: string;
  pacienteNome: string;
  textoClinico: string;
  resumoPaciente: string;
  data?: string;
}) {
  const now = new Date().toISOString();
  await addDoc(collection(db, 'evolucoes'), {
    pacienteId: input.pacienteId,
    pacienteNome: input.pacienteNome,
    data: input.data || now,
    textoClinico: input.textoClinico.trim(),
    resumoPaciente: input.resumoPaciente.trim() || input.textoClinico.trim(),
    status: 'rascunho',
    validada: false,
    validadaEm: null,
    validadaPor: null,
    isDemo: true,
    criadoEm: now,
  });
}

export async function editarEvolucaoRascunho(
  evolucaoId: string,
  updates: { textoClinico: string; resumoPaciente: string }
) {
  await updateDoc(doc(db, 'evolucoes', evolucaoId), {
    textoClinico: updates.textoClinico.trim(),
    resumoPaciente: updates.resumoPaciente.trim() || updates.textoClinico.trim(),
  });
}

export async function validarEPublicarEvolucao(
  evolucaoId: string,
  validadaPor = CLINICA_INFO.fisioterapeutaResponsavel
) {
  await updateDoc(doc(db, 'evolucoes', evolucaoId), {
    status: 'validada',
    validada: true,
    validadaEm: new Date().toISOString(),
    validadaPor,
  });
}

export async function excluirEvolucao(evolucaoId: string) {
  await deleteDoc(doc(db, 'evolucoes', evolucaoId));
}
