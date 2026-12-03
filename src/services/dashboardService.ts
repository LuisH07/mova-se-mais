import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { CLINICA_INFO } from '@/constants/clinica';
import { ConfigClinica } from '@/types/models';

const DEFAULT_CONFIG: ConfigClinica = {
  nomeClinica: CLINICA_INFO.nome,
  fisioterapeutaResponsavel: CLINICA_INFO.fisioterapeutaResponsavel,
  metaMensalSessoes: 80,
  metaMensalReceita: 8000,
  atualizadoEm: new Date().toISOString(),
};

export function subscribeConfigClinica(onChange: (cfg: ConfigClinica) => void) {
  return onSnapshot(doc(db, 'config_clinica', 'referencia'), (snap) => {
    if (!snap.exists()) {
      onChange(DEFAULT_CONFIG);
      return;
    }
    onChange(snap.data() as ConfigClinica);
  });
}

export async function salvarConfigClinica(updates: {
  metaMensalSessoes: number;
  metaMensalReceita: number;
}) {
  await setDoc(
    doc(db, 'config_clinica', 'referencia'),
    {
      nomeClinica: CLINICA_INFO.nome,
      fisioterapeutaResponsavel: CLINICA_INFO.fisioterapeutaResponsavel,
      metaMensalSessoes: Math.max(1, Number(updates.metaMensalSessoes) || 80),
      metaMensalReceita: Math.max(100, Number(updates.metaMensalReceita) || 8000),
      atualizadoEm: new Date().toISOString(),
    },
    { merge: true }
  );
}
