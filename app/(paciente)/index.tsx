import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Award,
  Calendar,
  CheckSquare,
  Dumbbell,
  Gift,
  Star,
  Target,
  TrendingUp,
} from 'lucide-react-native';
import { Badge, Button, Card, SectionHeader, StatCard } from '@/components/ui';
import { CLINICA_INFO, DEMO_IDS, REGRAS_PONTUACAO } from '@/constants/clinica';
import { COLORS, ICON_SIZE, RADIUS, SPACING } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { subscribeAgendaPaciente } from '@/services/agendaService';
import {
  subscribeExerciciosPaciente,
  subscribeMetasPaciente,
} from '@/services/atividadesService';
import { subscribePacienteById } from '@/services/pacientesService';
import {
  ExercicioDomiciliar,
  MetaTerapeutica,
  Paciente,
  SessaoAgenda,
} from '@/types/models';
import { formatDateTimeBR } from '@/utils/formatters';

export default function PacienteHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const pacienteId = user?.pacienteId || DEMO_IDS.pacientePrincipal;

  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [exercicios, setExercicios] = useState<ExercicioDomiciliar[]>([]);
  const [metas, setMetas] = useState<MetaTerapeutica[]>([]);
  const [sessoes, setSessoes] = useState<SessaoAgenda[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribePacienteById(pacienteId, setPaciente),
      subscribeExerciciosPaciente(pacienteId, setExercicios),
      subscribeMetasPaciente(pacienteId, setMetas),
      subscribeAgendaPaciente(pacienteId, setSessoes),
    ];
    return () => unsubs.forEach((u) => u());
  }, [pacienteId]);

  const resumo = useMemo(() => {
    const exPendentes = exercicios.filter((e) => !e.feito).length;
    const metasPendentes = metas.filter((m) => !m.concluida).length;
    const proximaSessao = [...sessoes]
      .filter((s) => s.status === 'agendada')
      .sort((a, b) => (a.dataHora || '').localeCompare(b.dataHora || ''))[0];
    return { exPendentes, metasPendentes, proximaSessao };
  }, [exercicios, metas, sessoes]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.pointsBanner}>
        <View style={styles.bannerTop}>
          <View style={styles.flex1}>
            <Text style={styles.greeting}>
              Olá, {paciente?.nome || user?.nome || 'Paciente'}
            </Text>
            <Text style={styles.slogan}>{CLINICA_INFO.slogan}</Text>
          </View>
          <View style={styles.trophyCircle}>
            <Award size={ICON_SIZE.lg} color={COLORS.white} />
          </View>
        </View>

        <View style={styles.saldoBlock}>
          <Text style={styles.saldoLabel}>SEU SALDO ATUAL</Text>
          <Text style={styles.saldoValue}>{paciente?.pontosSaldo ?? 0} pontos</Text>
        </View>

        <View style={styles.stageRow}>
          <TrendingUp size={ICON_SIZE.sm} color={COLORS.primaryLight} />
          <Text style={styles.stageText} numberOfLines={2}>
            {paciente?.etapaAtual || 'Etapa 1: Adaptação e Mobilidade'} • Semana{' '}
            {paciente?.semanaAtual ?? 1}
          </Text>
        </View>

        <View style={styles.bannerActions}>
          <Button
            title="Fazer Exercícios"
            compact
            variant="accent"
            style={styles.flex1}
            onPress={() => router.push('/(paciente)/atividades')}
            icon={<CheckSquare size={ICON_SIZE.xs} color={COLORS.white} />}
          />
          <Button
            title="Ver Recompensas"
            compact
            variant="secondary"
            style={styles.flex1}
            onPress={() => router.push('/(paciente)/recompensas')}
            icon={<Gift size={ICON_SIZE.xs} color={COLORS.primaryDark} />}
          />
        </View>
      </Card>

      <View style={styles.kpiRow}>
        <StatCard
          label="Exercícios pendentes"
          value={resumo.exPendentes}
          subtitle={`${exercicios.length} prescrito(s)`}
          icon={<Dumbbell size={ICON_SIZE.md} color={COLORS.primaryDark} />}
          accentBg={COLORS.primaryLight}
        />
        <StatCard
          label="Metas ativas"
          value={resumo.metasPendentes}
          subtitle={`${metas.length} no plano`}
          icon={<Target size={ICON_SIZE.md} color={COLORS.accent} />}
          accentBg={COLORS.accentLight}
        />
      </View>

      <Card style={styles.cardGap}>
        <SectionHeader
          title="Próxima Sessão Agendada"
          subtitle="Confira seu próximo atendimento na clínica"
          icon={<Calendar size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />
        {resumo.proximaSessao ? (
          <View style={styles.nextSessionBox}>
            <View style={styles.rowBetween}>
              <Text style={styles.nextTitle}>{resumo.proximaSessao.servicoNome}</Text>
              <Badge label="Agendada" tone="info" />
            </View>
            <Text style={styles.nextSub}>{resumo.proximaSessao.modalidade}</Text>
            <Text style={styles.nextDate}>
              {formatDateTimeBR(resumo.proximaSessao.dataHora)}
            </Text>
            <Badge
              label={`+${resumo.proximaSessao.pontosComparecimento} pts ao comparecer`}
              tone="gold"
            />
          </View>
        ) : (
          <Text style={styles.emptySessionText}>
            Nenhuma sessão futura agendada no momento.
          </Text>
        )}
      </Card>

      <Card style={styles.cardGap}>
        <SectionHeader
          title="Como acumular pontos no MOVA-SE+"
          subtitle="6 formas simples de pontuar durante sua reabilitação"
          icon={<Star size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />
        <View style={styles.rulesList}>
          {REGRAS_PONTUACAO.map((regra) => (
            <View key={regra.categoria} style={styles.ruleRow}>
              <View style={styles.flex1}>
                <Text style={styles.ruleTitle}>{regra.titulo}</Text>
                <Text style={styles.ruleDesc}>{regra.descricao}</Text>
              </View>
              <Badge label={regra.pontos} tone="gold" />
            </View>
          ))}
        </View>
      </Card>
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
  pointsBanner: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primaryDark,
    gap: SPACING.md,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  flex1: {
    flex: 1,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  slogan: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryLight,
    marginTop: 2,
  },
  trophyCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saldoBlock: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 2,
  },
  saldoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryLight,
    letterSpacing: 0.6,
  },
  saldoValue: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stageText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.white,
  },
  bannerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  cardGap: {
    gap: SPACING.md,
  },
  nextSessionBox: {
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  nextTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
  },
  nextSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  nextDate: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  emptySessionText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  rulesList: {
    gap: SPACING.sm,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  ruleTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  ruleDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
