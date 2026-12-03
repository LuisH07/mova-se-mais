import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Calendar,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react-native';
import {
  Badge,
  BadgeTone,
  Button,
  Card,
  EmptyState,
  SegmentedTabs,
} from '@/components/ui';
import { DEMO_IDS } from '@/constants/clinica';
import { COLORS, ICON_SIZE, SPACING } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { subscribeAgendaPaciente } from '@/services/agendaService';
import {
  alternarParticipacaoEvento,
  subscribeComunidadeEventos,
} from '@/services/comunidadeService';
import { subscribeEvolucoesPaciente } from '@/services/evolucoesService';
import {
  ComunidadeEvento,
  Evolucao,
  SessaoAgenda,
  StatusAgenda,
} from '@/types/models';
import {
  formatDateTimeBR,
  getStatusAgendaLabel,
  getTipoComunidadeLabel,
} from '@/utils/formatters';

type TabAcomp = 'evolucoes' | 'agenda' | 'comunidade';

function statusTone(status: StatusAgenda): BadgeTone {
  switch (status) {
    case 'compareceu':
      return 'success';
    case 'agendada':
      return 'info';
    case 'falta':
      return 'warning';
    case 'cancelada':
      return 'danger';
  }
}

export default function PacienteAcompanhamentoScreen() {
  const { user } = useAuth();
  const pacienteId = user?.pacienteId || DEMO_IDS.pacientePrincipal;

  const [tab, setTab] = useState<TabAcomp>('evolucoes');
  const [evolucoes, setEvolucoes] = useState<Evolucao[]>([]);
  const [sessoes, setSessoes] = useState<SessaoAgenda[]>([]);
  const [eventos, setEventos] = useState<ComunidadeEvento[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribeEvolucoesPaciente(pacienteId, true, setEvolucoes),
      subscribeAgendaPaciente(pacienteId, setSessoes),
      subscribeComunidadeEventos(setEventos),
    ];
    return () => unsubs.forEach((u) => u());
  }, [pacienteId]);

  const eventosAtivos = eventos.filter((e) => e.ativo);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SegmentedTabs<TabAcomp>
        value={tab}
        onChange={setTab}
        options={[
          { value: 'evolucoes', label: 'Evoluções' },
          { value: 'agenda', label: 'Sessões' },
          { value: 'comunidade', label: 'Comunidade' },
        ]}
      />

      {tab === 'evolucoes' ? (
        <View style={styles.stack}>
          {evolucoes.length === 0 ? (
            <EmptyState
              title="Nenhuma evolução validada ainda"
              description="As evoluções aparecem aqui somente após revisão e validação da fisioterapeuta."
              icon={<ShieldCheck size={ICON_SIZE.lg} color={COLORS.textMuted} />}
            />
          ) : (
            evolucoes.map((evo) => (
              <Card key={evo.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <Text style={styles.metaText}>{formatDateTimeBR(evo.data)}</Text>
                  <Badge label="Validada" tone="success" />
                </View>
                <Text style={styles.bodyText}>{evo.resumoPaciente || evo.textoClinico}</Text>
                <View style={styles.inlineMeta}>
                  <ShieldCheck size={ICON_SIZE.xs} color={COLORS.success} />
                  <Text style={styles.validatedBy}>
                    Validada por {evo.validadaPor || 'Fisioterapeuta'}
                  </Text>
                </View>
              </Card>
            ))
          )}
        </View>
      ) : null}

      {tab === 'agenda' ? (
        <View style={styles.stack}>
          {sessoes.length === 0 ? (
            <EmptyState
              title="Nenhuma sessão registrada"
              icon={<Calendar size={ICON_SIZE.lg} color={COLORS.textMuted} />}
            />
          ) : (
            sessoes.map((sessao) => (
              <Card key={sessao.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemTitle, styles.flex1]}>
                    {sessao.servicoNome}
                    {sessao.pacoteSessaoRef ? ` (${sessao.pacoteSessaoRef})` : ''}
                  </Text>
                  <Badge
                    label={getStatusAgendaLabel(sessao.status)}
                    tone={statusTone(sessao.status)}
                  />
                </View>
                <Text style={styles.subText}>{sessao.modalidade}</Text>
                <View style={styles.inlineMeta}>
                  <Calendar size={ICON_SIZE.xs} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{formatDateTimeBR(sessao.dataHora)}</Text>
                </View>
                {sessao.pontosCreditados ? (
                  <Badge
                    label={`+${sessao.pontosComparecimento} pts creditados`}
                    tone="gold"
                  />
                ) : null}
              </Card>
            ))
          )}
        </View>
      ) : null}

      {tab === 'comunidade' ? (
        <View style={styles.stack}>
          {eventosAtivos.length === 0 ? (
            <EmptyState
              title="Nenhuma atividade aberta na Comunidade MOVA-SE+"
              icon={<HeartHandshake size={ICON_SIZE.lg} color={COLORS.textMuted} />}
            />
          ) : (
            eventosAtivos.map((ev) => {
              const inscrito = (ev.participantesIds || []).includes(pacienteId);
              return (
                <Card key={ev.id} style={styles.cardGap}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.itemTitle, styles.flex1]}>{ev.titulo}</Text>
                    <Badge label={getTipoComunidadeLabel(ev.tipo)} tone="info" />
                  </View>
                  <View style={styles.inlineMeta}>
                    <Calendar size={ICON_SIZE.xs} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>{formatDateTimeBR(ev.dataHora)}</Text>
                  </View>
                  <View style={styles.inlineMeta}>
                    <MapPin size={ICON_SIZE.xs} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>{ev.local}</Text>
                  </View>
                  <View style={styles.inlineMeta}>
                    <Users size={ICON_SIZE.xs} color={COLORS.primaryDark} />
                    <Text style={styles.metaText}>
                      {ev.participantesIds?.length ?? 0} participante(s) interessado(s)
                    </Text>
                  </View>
                  {ev.descricao ? <Text style={styles.bodyText}>{ev.descricao}</Text> : null}
                  <Button
                    title={inscrito ? 'Interesse confirmado (cancelar)' : 'Confirmar interesse'}
                    compact
                    variant={inscrito ? 'outline' : 'primary'}
                    onPress={() => alternarParticipacaoEvento(ev.id, pacienteId, inscrito)}
                    icon={
                      <CheckCircle2
                        size={ICON_SIZE.xs}
                        color={inscrito ? COLORS.primary : COLORS.white}
                      />
                    }
                  />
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
  subText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  bodyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  validatedBy: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
  },
});
