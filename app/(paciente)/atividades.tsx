import React, { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Dumbbell,
  PlayCircle,
  Target,
} from 'lucide-react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  SegmentedTabs,
} from '@/components/ui';
import { DEMO_IDS } from '@/constants/clinica';
import { COLORS, ICON_SIZE, SPACING } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import {
  concluirExercicio,
  concluirMeta,
  subscribeExerciciosPaciente,
  subscribeMetasPaciente,
} from '@/services/atividadesService';
import { subscribeExtratoPaciente } from '@/services/pontosService';
import {
  ExercicioDomiciliar,
  ExtratoPonto,
  MetaTerapeutica,
} from '@/types/models';
import {
  formatDateBR,
  formatDateTimeBR,
  getCategoriaExtratoLabel,
} from '@/utils/formatters';

type TabAtividades = 'exercicios' | 'metas' | 'extrato';
type FiltroExtrato = 'todos' | 'ganho' | 'resgate';

export default function PacienteAtividadesScreen() {
  const { user } = useAuth();
  const pacienteId = user?.pacienteId || DEMO_IDS.pacientePrincipal;

  const [tab, setTab] = useState<TabAtividades>('exercicios');
  const [filtroExtrato, setFiltroExtrato] = useState<FiltroExtrato>('todos');
  const [exercicios, setExercicios] = useState<ExercicioDomiciliar[]>([]);
  const [metas, setMetas] = useState<MetaTerapeutica[]>([]);
  const [extrato, setExtrato] = useState<ExtratoPonto[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const unsubs = [
      subscribeExerciciosPaciente(pacienteId, setExercicios),
      subscribeMetasPaciente(pacienteId, setMetas),
      subscribeExtratoPaciente(pacienteId, setExtrato),
    ];
    return () => unsubs.forEach((u) => u());
  }, [pacienteId]);

  async function handleMarcarExercicio(ex: ExercicioDomiciliar) {
    setBusyId(ex.id);
    try {
      await concluirExercicio(ex.id);
      Alert.alert('Exercício concluído', `Você ganhou +${ex.pontos} pontos!`);
    } catch (err) {
      Alert.alert('Atenção', err instanceof Error ? err.message : 'Erro ao concluir exercício.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarcarMeta(meta: MetaTerapeutica) {
    setBusyId(meta.id);
    try {
      await concluirMeta(meta.id);
      Alert.alert('Meta cumprida', `Parabéns! Você ganhou +${meta.pontos} pontos.`);
    } catch (err) {
      Alert.alert('Atenção', err instanceof Error ? err.message : 'Erro ao concluir meta.');
    } finally {
      setBusyId(null);
    }
  }

  const extratoFiltrado = extrato.filter((item) => {
    if (filtroExtrato === 'todos') return true;
    return item.tipo === filtroExtrato;
  });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SegmentedTabs<TabAtividades>
        value={tab}
        onChange={setTab}
        options={[
          { value: 'exercicios', label: 'Exercícios' },
          { value: 'metas', label: 'Metas' },
          { value: 'extrato', label: 'Extrato' },
        ]}
      />

      {tab === 'exercicios' ? (
        <View style={styles.stack}>
          {exercicios.length === 0 ? (
            <EmptyState
              title="Nenhum exercício domiciliar prescrito"
              description="Quando sua fisioterapeuta prescrever exercícios, eles aparecerão aqui."
              icon={<Dumbbell size={ICON_SIZE.lg} color={COLORS.textMuted} />}
            />
          ) : (
            exercicios.map((ex) => (
              <Card key={ex.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemTitle, styles.flex1]}>{ex.titulo}</Text>
                  <Badge
                    label={ex.feito ? 'Concluído' : `+${ex.pontos} pts`}
                    tone={ex.feito ? 'success' : 'gold'}
                  />
                </View>
                <Text style={styles.metaText}>Frequência: {ex.frequencia}</Text>
                <Text style={styles.bodyText}>{ex.orientacoes}</Text>

                <View style={styles.actionsRow}>
                  {ex.videoUrl ? (
                    <Button
                      title="Vídeo de referência"
                      compact
                      variant="secondary"
                      onPress={() => Linking.openURL(ex.videoUrl!)}
                      icon={<PlayCircle size={ICON_SIZE.xs} color={COLORS.primaryDark} />}
                    />
                  ) : null}

                  {!ex.feito ? (
                    <Button
                      title={`Marcar como feito (+${ex.pontos} pts)`}
                      compact
                      variant="primary"
                      loading={busyId === ex.id}
                      style={styles.flex1}
                      onPress={() => handleMarcarExercicio(ex)}
                      icon={<CheckCircle2 size={ICON_SIZE.xs} color={COLORS.white} />}
                    />
                  ) : (
                    <Text style={styles.doneFoot}>
                      Realizado em {formatDateBR(ex.feitoEm)}
                    </Text>
                  )}
                </View>
              </Card>
            ))
          )}
        </View>
      ) : null}

      {tab === 'metas' ? (
        <View style={styles.stack}>
          {metas.length === 0 ? (
            <EmptyState
              title="Nenhuma meta cadastrada"
              description="Suas metas terapêuticas definidas pela clínica aparecerão aqui."
              icon={<Target size={ICON_SIZE.lg} color={COLORS.textMuted} />}
            />
          ) : (
            metas.map((meta) => (
              <Card key={meta.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemTitle, styles.flex1]}>{meta.titulo}</Text>
                  <Badge
                    label={meta.concluida ? 'Cumprida' : `+${meta.pontos} pts`}
                    tone={meta.concluida ? 'success' : 'gold'}
                  />
                </View>
                <Text style={styles.metaText}>Semana {meta.semanaReferencia}</Text>
                {meta.descricao ? <Text style={styles.bodyText}>{meta.descricao}</Text> : null}

                {!meta.concluida ? (
                  <Button
                    title={`Concluir meta (+${meta.pontos} pts)`}
                    compact
                    variant="primary"
                    loading={busyId === meta.id}
                    onPress={() => handleMarcarMeta(meta)}
                    icon={<CheckCircle2 size={ICON_SIZE.xs} color={COLORS.white} />}
                  />
                ) : (
                  <Text style={styles.doneFoot}>
                    Cumprida em {formatDateBR(meta.concluidaEm)}
                  </Text>
                )}
              </Card>
            ))
          )}
        </View>
      ) : null}

      {tab === 'extrato' ? (
        <View style={styles.stack}>
          <SegmentedTabs<FiltroExtrato>
            value={filtroExtrato}
            onChange={setFiltroExtrato}
            options={[
              { value: 'todos', label: 'Todos' },
              { value: 'ganho', label: 'Ganhos' },
              { value: 'resgate', label: 'Resgates' },
            ]}
          />
          {extratoFiltrado.length === 0 ? (
            <EmptyState title="Nenhuma movimentação no extrato" />
          ) : (
            extratoFiltrado.map((item) => {
              const isGanho = item.tipo === 'ganho';
              return (
                <Card key={item.id} style={styles.extratoCard}>
                  <View style={styles.extratoRow}>
                    {isGanho ? (
                      <ArrowUpCircle size={ICON_SIZE.md} color={COLORS.success} />
                    ) : (
                      <ArrowDownCircle size={ICON_SIZE.md} color={COLORS.accent} />
                    )}
                    <View style={styles.flex1}>
                      <Text style={styles.itemTitle}>{item.descricao}</Text>
                      <Text style={styles.metaText}>
                        {getCategoriaExtratoLabel(item.categoria)} • {formatDateTimeBR(item.data)}
                      </Text>
                    </View>
                    <Badge
                      label={isGanho ? `+${item.pontos} pts` : `-${item.pontos} pts`}
                      tone={isGanho ? 'success' : 'warning'}
                    />
                  </View>
                </Card>
              );
            })
          )}
        </View>
      ) : null}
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
  stack: {
    gap: SPACING.md,
  },
  cardGap: {
    gap: SPACING.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  flex1: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  bodyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    paddingTop: 4,
  },
  doneFoot: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
  },
  extratoCard: {
    paddingVertical: SPACING.md,
  },
  extratoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
});
