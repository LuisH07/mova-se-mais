import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  CheckCircle2,
  LogOut,
  RotateCcw,
  Stethoscope,
  Target,
} from 'lucide-react-native';
import { Badge, Button, Card, Input, SectionHeader } from '@/components/ui';
import { CLINICA_INFO } from '@/constants/clinica';
import { COLORS, ICON_SIZE, SPACING } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import {
  salvarConfigClinica,
  subscribeConfigClinica,
} from '@/services/dashboardService';

export default function ClinicaConfigScreen() {
  const { user, signOut, resetDemo, actionLoading } = useAuth();
  const [metaSessoes, setMetaSessoes] = useState('80');
  const [metaReceita, setMetaReceita] = useState('8000');
  const [savingMeta, setSavingMeta] = useState(false);

  useEffect(() => {
    return subscribeConfigClinica((cfg) => {
      setMetaSessoes(String(cfg.metaMensalSessoes ?? 80));
      setMetaReceita(String(cfg.metaMensalReceita ?? 8000));
    });
  }, []);

  async function handleSalvarMetas() {
    setSavingMeta(true);
    try {
      await salvarConfigClinica({
        metaMensalSessoes: Number(metaSessoes) || 80,
        metaMensalReceita: Number(metaReceita) || 8000,
      });
      Alert.alert('Metas atualizadas', 'Os valores de referência do painel foram salvos.');
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Falha ao salvar metas.');
    } finally {
      setSavingMeta(false);
    }
  }

  function handleConfirmReset() {
    Alert.alert(
      'Resetar Dados Demo',
      'Todos os registros de demonstração serão recriados com os valores iniciais da clínica MOVA-SE+. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resetar Agora',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetDemo();
              Alert.alert('Dados restaurados', 'O ambiente de demonstração foi reinicializado.');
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
          title="Perfil Profissional"
          subtitle={CLINICA_INFO.nome}
          icon={<Stethoscope size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />
        <Text style={styles.name}>{user?.nome || CLINICA_INFO.fisioterapeutaResponsavel}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badgesRow}>
          <Badge label="ERP Clínico (Fisioterapeuta)" tone="primary" />
          {user?.isDemo ? <Badge label="Sessão Demo" tone="gold" /> : null}
        </View>
      </Card>

      <Card style={styles.cardGap}>
        <SectionHeader
          title="Metas Mensais de Referência"
          subtitle="Exibidas no painel gerencial para acompanhamento do plano de negócios"
          icon={<Target size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />
        <Input
          label="Meta mensal de sessões"
          keyboardType="numeric"
          value={metaSessoes}
          onChangeText={setMetaSessoes}
        />
        <Input
          label="Meta mensal de receita de referência (R$)"
          keyboardType="numeric"
          value={metaReceita}
          onChangeText={setMetaReceita}
        />
        <Button
          title="Salvar Metas"
          loading={savingMeta}
          onPress={handleSalvarMetas}
          icon={<CheckCircle2 size={ICON_SIZE.sm} color={COLORS.white} />}
        />
      </Card>

      <Card style={styles.cardGap}>
        <SectionHeader
          title="Ambiente de Demonstração"
          subtitle="Restaura pacientes, agenda, evoluções, recompensas e eventos demo"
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
    gap: 8,
    flexWrap: 'wrap',
  },
});
