import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Award, CheckCircle2, Clock, Gift, ShoppingBag } from 'lucide-react-native';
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
import { subscribePacienteById } from '@/services/pacientesService';
import {
  resgatarRecompensa,
  subscribeRecompensas,
  subscribeResgatesPaciente,
} from '@/services/recompensasService';
import { Paciente, Recompensa, Resgate } from '@/types/models';
import {
  formatDateTimeBR,
  getCategoriaRecompensaLabel,
  getStatusResgateLabel,
} from '@/utils/formatters';

type TabRec = 'catalogo' | 'meus';

export default function PacienteRecompensasScreen() {
  const { user } = useAuth();
  const pacienteId = user?.pacienteId || DEMO_IDS.pacientePrincipal;

  const [tab, setTab] = useState<TabRec>('catalogo');
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [recompensas, setRecompensas] = useState<Recompensa[]>([]);
  const [resgates, setResgates] = useState<Resgate[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const unsubs = [
      subscribePacienteById(pacienteId, setPaciente),
      subscribeRecompensas(setRecompensas),
      subscribeResgatesPaciente(pacienteId, setResgates),
    ];
    return () => unsubs.forEach((u) => u());
  }, [pacienteId]);

  const saldo = paciente?.pontosSaldo ?? 0;

  function confirmResgate(rec: Recompensa) {
    Alert.alert(
      'Confirmar resgate',
      `Deseja resgatar "${rec.titulo}" por ${rec.custoPontos} pontos?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resgatar',
          onPress: async () => {
            setBusyId(rec.id);
            try {
              await resgatarRecompensa(pacienteId, rec.id);
              Alert.alert(
                'Resgate realizado',
                'Seu pedido foi registrado! Retire sua recompensa na recepção da clínica.'
              );
            } catch (err) {
              Alert.alert(
                'Não foi possível resgatar',
                err instanceof Error ? err.message : 'Tente novamente.'
              );
            } finally {
              setBusyId(null);
            }
          },
        },
      ]
    );
  }

  const disponiveis = recompensas.filter((r) => r.disponivel);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card highlighted style={styles.saldoCard}>
        <View style={styles.saldoRow}>
          <Award size={ICON_SIZE.lg} color={COLORS.accent} />
          <View style={styles.flex1}>
            <Text style={styles.saldoLabel}>Saldo disponível para resgate</Text>
            <Text style={styles.saldoValue}>{saldo} pontos</Text>
          </View>
        </View>
      </Card>

      <SegmentedTabs<TabRec>
        value={tab}
        onChange={setTab}
        options={[
          { value: 'catalogo', label: 'Catálogo' },
          { value: 'meus', label: `Meus Resgates (${resgates.length})` },
        ]}
      />

      {tab === 'catalogo' ? (
        <View style={styles.stack}>
          {disponiveis.length === 0 ? (
            <EmptyState
              title="Nenhuma recompensa disponível no momento"
              icon={<Gift size={ICON_SIZE.lg} color={COLORS.textMuted} />}
            />
          ) : (
            disponiveis.map((rec) => {
              const podeResgatar =
                saldo >= rec.custoPontos &&
                (rec.estoque === null || rec.estoque > 0);
              const faltam = Math.max(0, rec.custoPontos - saldo);

              return (
                <Card key={rec.id} style={styles.cardGap}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.itemTitle, styles.flex1]}>{rec.titulo}</Text>
                    <Badge label={`${rec.custoPontos} pts`} tone="gold" />
                  </View>
                  {rec.descricao ? <Text style={styles.bodyText}>{rec.descricao}</Text> : null}
                  <View style={styles.badgesRow}>
                    <Badge label={getCategoriaRecompensaLabel(rec.categoria)} tone="info" />
                    {rec.estoque !== null ? (
                      <Badge label={`Restam ${rec.estoque}`} tone="neutral" />
                    ) : null}
                  </View>
                  <Button
                    title={
                      podeResgatar
                        ? `Resgatar (${rec.custoPontos} pts)`
                        : `Faltam ${faltam} pontos`
                    }
                    compact
                    variant={podeResgatar ? 'accent' : 'outline'}
                    disabled={!podeResgatar}
                    loading={busyId === rec.id}
                    onPress={() => confirmResgate(rec)}
                    icon={
                      <ShoppingBag
                        size={ICON_SIZE.xs}
                        color={podeResgatar ? COLORS.white : COLORS.primary}
                      />
                    }
                  />
                </Card>
              );
            })
          )}
        </View>
      ) : null}

      {tab === 'meus' ? (
        <View style={styles.stack}>
          {resgates.length === 0 ? (
            <EmptyState
              title="Você ainda não realizou resgates"
              description="Acumule pontos nas sessões, exercícios e metas para trocar por recompensas."
            />
          ) : (
            resgates.map((res) => (
              <Card key={res.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemTitle, styles.flex1]}>{res.recompensaTitulo}</Text>
                  <Badge
                    label={getStatusResgateLabel(res.status)}
                    tone={res.status === 'entregue' ? 'success' : 'warning'}
                  />
                </View>
                <View style={styles.rowBetween}>
                  <Text style={styles.pointsSpent}>-{res.pontosGastos} pts</Text>
                  <Text style={styles.metaText}>{formatDateTimeBR(res.data)}</Text>
                </View>
                <View style={styles.statusFoot}>
                  {res.status === 'entregue' ? (
                    <>
                      <CheckCircle2 size={ICON_SIZE.xs} color={COLORS.success} />
                      <Text style={styles.deliveredText}>
                        Entregue em {formatDateTimeBR(res.entregueEm)}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Clock size={ICON_SIZE.xs} color={COLORS.warning} />
                      <Text style={styles.pendingText}>
                        Aguardando retirada na recepção da clínica
                      </Text>
                    </>
                  )}
                </View>
              </Card>
            ))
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
  saldoCard: {
    paddingVertical: SPACING.md,
  },
  saldoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  flex1: {
    flex: 1,
  },
  saldoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saldoValue: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primaryDark,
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
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  bodyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pointsSpent: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  statusFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deliveredText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
  },
  pendingText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.warning,
  },
});
