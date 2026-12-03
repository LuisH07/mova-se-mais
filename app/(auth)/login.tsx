import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  LogIn,
  Stethoscope,
  UserCheck,
} from 'lucide-react-native';
import { BrandLogo, Button, Card, Input } from '@/components/ui';
import { isFirebaseConfigured } from '@/config/firebase';
import { CLINICA_INFO } from '@/constants/clinica';
import { COLORS, ICON_SIZE, SPACING } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginScreen() {
  const { signInWithEmail, signInAsDemo, actionLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleEmailLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Campos obrigatórios', 'Informe seu e-mail e sua senha para entrar.');
      return;
    }
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível realizar o login.';
      Alert.alert('Erro ao entrar', msg);
    }
  }

  async function handleDemoLogin(role: 'paciente' | 'fisioterapeuta') {
    try {
      await signInAsDemo(role);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Não foi possível iniciar a sessão de demonstração.';
      Alert.alert('Acesso de demonstração', msg);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandBlock}>
            <BrandLogo size={80} layout="vertical" showWordmark showSlogan />
            <Text style={styles.brandSub}>
              ERP Clínico & Aplicativo do Paciente • {CLINICA_INFO.fisioterapeutaResponsavel}
            </Text>
          </View>

          {!isFirebaseConfigured ? (
            <Card style={styles.warnCard}>
              <View style={styles.warnRow}>
                <AlertTriangle size={ICON_SIZE.md} color={COLORS.warning} />
                <Text style={styles.warnText}>
                  Variáveis EXPO_PUBLIC_FIREBASE_* não detectadas no arquivo .env. Preencha o
                  .env a partir do .env.example antes de testar os dados online.
                </Text>
              </View>
            </Card>
          ) : null}

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Acesso rápido (Demonstração)</Text>
            <Text style={styles.cardDesc}>
              Carrega automaticamente os dados iniciais da clínica caso o banco esteja vazio.
            </Text>
            <View style={styles.demoButtons}>
              <Button
                title="Entrar como Paciente Demo"
                variant="accent"
                loading={actionLoading}
                onPress={() => handleDemoLogin('paciente')}
                icon={<UserCheck size={ICON_SIZE.sm} color={COLORS.white} />}
              />
              <Button
                title="Entrar como Fisioterapeuta Demo"
                variant="primary"
                loading={actionLoading}
                onPress={() => handleDemoLogin('fisioterapeuta')}
                icon={<Stethoscope size={ICON_SIZE.sm} color={COLORS.white} />}
              />
            </View>
          </Card>

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Entrar com e-mail e senha</Text>
            <Input
              label="E-mail"
              placeholder="nome@exemplo.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Input
              label="Senha"
              placeholder="Digite sua senha"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <Button
              title="Entrar"
              variant="outline"
              loading={actionLoading}
              onPress={handleEmailLogin}
              icon={<LogIn size={ICON_SIZE.sm} color={COLORS.primary} />}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  flex: {
    flex: 1,
  },
  container: {
    padding: SPACING.xl,
    gap: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  brandBlock: {
    alignItems: 'center',
    gap: 8,
    marginTop: SPACING.md,
  },
  brandSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  warnCard: {
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warning,
  },
  warnRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'flex-start',
  },
  warnText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.warning,
    fontWeight: '600',
    lineHeight: 17,
  },
  card: {
    gap: SPACING.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
  demoButtons: {
    gap: SPACING.sm,
  },
});
