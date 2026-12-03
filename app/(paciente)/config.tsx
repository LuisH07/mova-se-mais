import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LogOut, RotateCcw, User } from 'lucide-react-native';
import { Badge, Button, Card, SectionHeader } from '@/components/ui';
import { CLINICA_INFO, DEMO_IDS } from '@/constants/clinica';
import { COLORS, ICON_SIZE, SPACING } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { subscribePacienteById } from '@/services/pacientesService';
import { Paciente } from '@/types/models';

export default function PacienteConfigScreen() {
  const { user, signOut, resetDemo, actionLoading } = useAuth();
  const pacienteId = user?.pacienteId || DEMO_IDS.pacientePrincipal;
  const [paciente, setPaciente] = useState<Paciente | null>(null);

  useEffect(() => {
    return subscribePacienteById(pacienteId, setPaciente);
  }, [pacienteId]);

  function handleConfirmReset() {
    Alert.alert(
      'Resetar Dados Demo',
      'Deseja restaurar todos os dados iniciais de demonstração do MOVA-SE+?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resetar Agora',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetDemo();
              Alert.alert('Dados restaurados', 'Os dados de demonstração foram reinicializados.');
            } catch (err) {
              Alert.alert('Erro', err instanceof Error ? err.message : 'Falha ao resetar.');
            }
          },
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.cardGap}>
        <SectionHeader
          title="Meu Perfil"
          subtitle={`${CLINICA_INFO.nome} — ${CLINICA_INFO.slogan}`}
          icon={<User size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />
        <Text style={styles.name}>{paciente?.nome || user?.nome}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badgesRow}>
          <Badge label="App do Paciente" tone="primary" />
          {paciente ? <Badge label={`Semana ${paciente.semanaAtual}`} tone="info" /> : null}
          {user?.isDemo ? <Badge label="Sessão Demo" tone="gold" /> : null}
        </View>
      </Card>

      <Card style={styles.cardGap}>
        <SectionHeader
          title="Ambiente de Demonstração"
          subtitle="Recria os dados iniciais de pontos, exercícios, metas, sessões e recompensas"
          icon={<RotateCcw size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />
        <Button
          title="Resetar Dados Demo"
          variant="outline"
          loading={actionLoading}
          onPress={handleConfirmReset}
          icon={<RotateCcw size={ICON_SIZE.sm} color={COLORS.primary} />}
        />
      </Card>

      <Button
        title="Sair da Conta"
        variant="danger"
        loading={actionLoading}
        onPress={signOut}
        icon={<LogOut size={ICON_SIZE.sm} color={COLORS.white} />}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  cardGap: {
    gap: SPACING.md,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  email: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
