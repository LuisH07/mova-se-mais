import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Activity,
  Award,
  Banknote,
  CalendarCheck,
  Package,
  Target,
  Users,
} from 'lucide-react-native';
import { Badge, Button, Card, SectionHeader, StatCard } from '@/components/ui';
import {
  CLINICA_INFO,
  MODALIDADES_ATENDIMENTO,
  SERVICOS_CLINICA,
} from '@/constants/clinica';
import { COLORS, ICON_SIZE, RADIUS, SPACING } from '@/constants/theme';
import { subscribeAgendaClinica } from '@/services/agendaService';
import { subscribeConfigClinica } from '@/services/dashboardService';
import { subscribePacientes } from '@/services/pacientesService';
import { subscribeTodoExtrato } from '@/services/pontosService';
import { subscribeTodosResgates } from '@/services/recompensasService';
import {
  ConfigClinica,
  ExtratoPonto,
  Paciente,
  Resgate,
  SessaoAgenda,
} from '@/types/models';
import { formatBRL } from '@/utils/formatters';

export default function ClinicaDashboardScreen() {
  const router = useRouter();
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [sessoes, setSessoes] = useState<SessaoAgenda[]>([]);
  const [extrato, setExtrato] = useState<ExtratoPonto[]>([]);
  const [resgates, setResgates] = useState<Resgate[]>([]);
  const [config, setConfig] = useState<ConfigClinica | null>(null);

  useEffect(() => {
    const unsubs = [
      subscribePacientes(setPacientes),
      subscribeAgendaClinica(setSessoes),
      subscribeTodoExtrato(setExtrato),
      subscribeTodosResgates(setResgates),
      subscribeConfigClinica(setConfig),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const metrics = useMemo(() => {
    const ativos = pacientes.filter((p) => p.ativo);
    const criancas = ativos.filter((p) => p.faixaEtaria === 'crianca').length;
    const adultos = ativos.filter((p) => p.faixaEtaria === 'adulto').length;
    const idosos = ativos.filter((p) => p.faixaEtaria === 'idoso').length;

    const realizadas = sessoes.filter((s) => s.status === 'compareceu');
    const agendadas = sessoes.filter((s) => s.status === 'agendada');
    const receitaRef = realizadas.reduce((acc, s) => acc + Number(s.valorReferencia || 0), 0);

    const pontosDistribuidos = extrato
      .filter((e) => e.tipo === 'ganho')
      .reduce((acc, e) => acc + Number(e.pontos || 0), 0);
    const resgatesPendentes = resgates.filter((r) => r.status === 'solicitado').length;

    const metaSessoes = config?.metaMensalSessoes ?? 80;
    const metaReceita = config?.metaMensalReceita ?? 8000;
    const pctSessoes = Math.min(100, Math.round((realizadas.length / Math.max(1, metaSessoes)) * 100));
    const pctReceita = Math.min(100, Math.round((receitaRef / Math.max(1, metaReceita)) * 100));

    return {
      ativosTotal: ativos.length,
      faixaResumo: `${criancas} Cri • ${adultos} Adu • ${idosos} Ido`,
      realizadasCount: realizadas.length,
      agendadasCount: agendadas.length,
      receitaRef,
      pontosDistribuidos,
      resgatesTotal: resgates.length,
      resgatesPendentes,
      metaSessoes,
      metaReceita,
      pctSessoes,
      pctReceita,
    };
  }, [pacientes, sessoes, extrato, resgates, config]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card highlighted style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.heroIcon}>
            <Activity size={ICON_SIZE.lg} color={COLORS.white} />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>{CLINICA_INFO.nome} — Painel Clínico</Text>
            <Text style={styles.heroSub}>{CLINICA_INFO.fisioterapeutaResponsavel}</Text>
            <Text style={styles.heroSlogan}>{CLINICA_INFO.slogan}</Text>
          </View>
        </View>
        <View style={styles.quickRow}>
          <Button
            title="Pacientes"
            compact
            variant="primary"
            style={styles.quickBtn}
            onPress={() => router.push('/(clinica)/pacientes')}
            icon={<Users size={ICON_SIZE.xs} color={COLORS.white} />}
          />
          <Button
            title="Agenda"
            compact
            variant="outline"
            style={styles.quickBtn}
            onPress={() => router.push('/(clinica)/agenda')}
            icon={<CalendarCheck size={ICON_SIZE.xs} color={COLORS.primary} />}
          />
        </View>
      </Card>

      {metrics.resgatesPendentes > 0 ? (
        <Card style={styles.pendingBanner}>
          <View style={styles.pendingRow}>
            <Package size={ICON_SIZE.md} color={COLORS.warning} />
            <View style={styles.pendingInfo}>
              <Text style={styles.pendingTitle}>
                {metrics.resgatesPendentes} resgate(s) aguardando entrega
              </Text>
              <Text style={styles.pendingDesc}>
                Confira e registre a entrega na aba Catálogo.
              </Text>
            </View>
            <Button
              title="Ver"
              compact
              variant="secondary"
              onPress={() => router.push('/(clinica)/catalogo')}
            />
          </View>
        </Card>
      ) : null}

      <View style={styles.kpiGrid}>
        <StatCard
          label="Pacientes Ativos"
          value={metrics.ativosTotal}
          subtitle={metrics.faixaResumo}
          icon={<Users size={ICON_SIZE.md} color={COLORS.primaryDark} />}
          accentBg={COLORS.primaryLight}
        />
        <StatCard
          label="Sessões Realizadas"
          value={metrics.realizadasCount}
          subtitle={`${metrics.agendadasCount} agendada(s)`}
          icon={<CalendarCheck size={ICON_SIZE.md} color={COLORS.info} />}
          accentBg={COLORS.infoBg}
        />
        <StatCard
          label="Pontos Distribuídos"
          value={`${metrics.pontosDistribuidos} pts`}
          subtitle={`${metrics.resgatesTotal} resgate(s)`}
          icon={<Award size={ICON_SIZE.md} color={COLORS.accent} />}
          accentBg={COLORS.accentLight}
        />
        <StatCard
          label="Receita de Referência"
          value={formatBRL(metrics.receitaRef)}
          subtitle="Sessões confirmadas"
          icon={<Banknote size={ICON_SIZE.md} color={COLORS.success} />}
          accentBg={COLORS.successBg}
        />
      </View>

      <Card style={styles.sectionCard}>
        <SectionHeader
          title="Metas de Referência (Plano de Negócios)"
          subtitle="Acompanhamento direto por contagem de sessões confirmadas"
          icon={<Target size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />

        <View style={styles.progressBlock}>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>Meta de Atendimentos</Text>
            <Text style={styles.progressValue}>
              {metrics.realizadasCount} / {metrics.metaSessoes} sessões ({metrics.pctSessoes}%)
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fillPrimary, { width: `${metrics.pctSessoes}%` }]} />
          </View>
        </View>

        <View style={styles.progressBlock}>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>Meta de Receita de Referência</Text>
            <Text style={styles.progressValue}>
              {formatBRL(metrics.receitaRef)} / {formatBRL(metrics.metaReceita)} ({metrics.pctReceita}%)
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fillSuccess, { width: `${metrics.pctReceita}%` }]} />
          </View>
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <SectionHeader
          title="Tabela Oficial de Serviços e Preços"
          subtitle="Valores de referência cadastrados para agenda e painel"
          icon={<Banknote size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
        />
        <View style={styles.tableList}>
          {SERVICOS_CLINICA.map((item) => (
            <View key={item.codigo} style={styles.tableRow}>
              <View style={styles.tableLeft}>
                <Text style={styles.tableTitle}>{item.nome}</Text>
                <Text style={styles.tableSub}>{item.unidade}</Text>
              </View>
              <Badge label={formatBRL(item.valorReferencia)} tone="primary" />
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <SectionHeader
          title="Modalidades Atendidas"
          subtitle="Especialidades disponíveis nos atendimentos"
        />
        <View style={styles.chipsWrap}>
          {MODALIDADES_ATENDIMENTO.map((mod) => (
            <Badge key={mod} label={mod} tone="info" />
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
  heroCard: {
    gap: SPACING.md,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  heroSub: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  heroSlogan: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  quickRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  quickBtn: {
    flex: 1,
  },
  pendingBanner: {
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warning,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pendingInfo: {
    flex: 1,
  },
  pendingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.warning,
  },
  pendingDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  sectionCard: {
    gap: SPACING.md,
  },
  progressBlock: {
    gap: 6,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  track: {
    height: 9,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },
  fillPrimary: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
  },
  fillSuccess: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.full,
  },
  tableList: {
    gap: SPACING.sm,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  tableLeft: {
    flex: 1,
  },
  tableTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  tableSub: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
