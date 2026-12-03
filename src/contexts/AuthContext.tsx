import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/config/firebase';
import { CLINICA_INFO, DEMO_IDS } from '@/constants/clinica';
import { ensureDemoSeed, resetDemoData } from '@/services/demoSeedService';
import { UserProfile, UserRole } from '@/types/models';

const DEMO_STORAGE_KEY = '@mova_se_mais:demo_session';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  actionLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInAsDemo: (role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
  resetDemo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function buildDemoProfile(role: UserRole): UserProfile {
  const now = new Date().toISOString();
  if (role === 'fisioterapeuta') {
    return {
      uid: DEMO_IDS.fisioUid,
      nome: CLINICA_INFO.fisioterapeutaResponsavel,
      email: 'fisio.demo@movasemais.com',
      role: 'fisioterapeuta',
      isDemo: true,
      criadoEm: now,
    };
  }
  return {
    uid: DEMO_IDS.pacienteUid,
    nome: 'Maria Clara Silva',
    email: 'paciente.demo@movasemais.com',
    role: 'paciente',
    pacienteId: DEMO_IDS.pacientePrincipal,
    isDemo: true,
    criadoEm: now,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const storedDemo = await AsyncStorage.getItem(DEMO_STORAGE_KEY);
        if (storedDemo && active) {
          const parsed = JSON.parse(storedDemo) as UserProfile;
          setUser(parsed);
          if (isFirebaseConfigured) {
            ensureDemoSeed().catch(() => {});
          }
          setLoading(false);
          return;
        }
      } catch {
        // Ignora erro de leitura local
      }

      if (!isFirebaseConfigured) {
        if (active) setLoading(false);
        return;
      }

      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (!active) return;
        if (!fbUser || fbUser.isAnonymous) {
          setLoading(false);
          return;
        }
        try {
          const profileSnap = await getDoc(doc(db, 'users', fbUser.uid));
          if (profileSnap.exists()) {
            const data = profileSnap.data() as Omit<UserProfile, 'uid'>;
            setUser({ uid: fbUser.uid, ...data });
          } else {
            setUser({
              uid: fbUser.uid,
              nome: fbUser.displayName || fbUser.email || 'Paciente',
              email: fbUser.email || '',
              role: 'paciente',
              pacienteId: fbUser.uid,
              isDemo: false,
              criadoEm: new Date().toISOString(),
            });
          }
        } catch {
          setUser(null);
        } finally {
          if (active) setLoading(false);
        }
      });

      return unsub;
    }

    let unsubscribe: (() => void) | undefined;
    hydrate().then((fn) => {
      if (typeof fn === 'function') {
        unsubscribe = fn;
      }
    });

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  async function signInWithEmail(email: string, password: string) {
    if (!isFirebaseConfigured) {
      throw new Error('Variáveis de ambiente do aplicativo (.env) não foram carregadas.');
    }
    setActionLoading(true);
    try {
      await AsyncStorage.removeItem(DEMO_STORAGE_KEY);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const profileSnap = await getDoc(doc(db, 'users', cred.user.uid));
      if (profileSnap.exists()) {
        const data = profileSnap.data() as Omit<UserProfile, 'uid'>;
        setUser({ uid: cred.user.uid, ...data });
      } else {
        setUser({
          uid: cred.user.uid,
          nome: cred.user.displayName || email.trim(),
          email: email.trim(),
          role: 'paciente',
          pacienteId: cred.user.uid,
          isDemo: false,
          criadoEm: new Date().toISOString(),
        });
      }
    } finally {
      setActionLoading(false);
    }
  }

  async function signInAsDemo(role: UserRole) {
    if (!isFirebaseConfigured) {
      throw new Error('Preencha o arquivo .env a partir do .env.example para conectar aos dados.');
    }
    setActionLoading(true);
    try {
      // Autenticação anônima opcional caso o projeto exija sessão autenticada
      if (!auth.currentUser) {
        try {
          await signInAnonymously(auth);
        } catch {
          // Segue mesmo se login anônimo não estiver habilitado
        }
      }
      await ensureDemoSeed();
      const profile = buildDemoProfile(role);
      await AsyncStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(profile));
      setUser(profile);
    } finally {
      setActionLoading(false);
    }
  }

  async function signOut() {
    setActionLoading(true);
    try {
      await AsyncStorage.removeItem(DEMO_STORAGE_KEY);
      if (auth.currentUser) {
        await firebaseSignOut(auth).catch(() => {});
      }
      setUser(null);
    } finally {
      setActionLoading(false);
    }
  }

  async function resetDemo() {
    setActionLoading(true);
    try {
      await resetDemoData();
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        actionLoading,
        signInWithEmail,
        signInAsDemo,
        signOut,
        resetDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return ctx;
}
