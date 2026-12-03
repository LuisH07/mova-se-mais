import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Award,
  Banknote,
  Calendar,
  CheckCircle2,
  Plus,
  User,
  XCircle,
} from 'lucide-react-native';
import {
  Badge,
  BadgeTone,
  Button,
  Card,
  EmptyState,
  Input,
  ModalSheet,
  SegmentedTabs,
} from '@/components/ui';
import {
  MODALIDADES_ATENDIMENTO,
  PONTOS_PADRAO,
  SERVICOS_CLINICA,
} from '@/constants/clinica';
import { COLORS, ICON_SIZE, RADIUS, SPACING } from '@/constants/theme';
import {
  atualizarStatusSessao,
  confirmarComparecimentoSessao,
  criarSessaoAgenda,
  subscribeAgendaClinica,
} from '@/services/agendaService';
import { subscribePacientes } from '@/services/pacientesService';
import {
  ModalidadeAtendimento,
  Paciente,
  ServicoCodigo,
  SessaoAgenda,
  StatusAgenda,
} from '@/types/models';
import {
  formatBRL,
  formatDateTimeBR,
  formatInputDateTimeDefault,
  getStatusAgendaLabel,
  parseUserDateTimeToIso,
} from '@/utils/formatters';

type FiltroStatus = 'todas' | StatusAgenda;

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

export default function ClinicaAgendaScreen() {
  const [sessoes, setSessoes] = useState<SessaoAgenda[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('todas');
  const [filtroModalidade, setFiltroModalidade] = useState<string>('todas');
  const [modalOpen, setModalOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form Novo Atendimento
  const [pacienteId, setPacienteId] = useState('');
  const [dataHoraInput, setDataHoraInput] = useState(formatInputDateTimeDefault(1, 10));
  const [servicoCodigo, setServicoCodigo] = useState<ServicoCodigo>('sessao_individual');
  const [modalidade, setModalidade] = useState<ModalidadeAtendimento>(
    MODALIDADES_ATENDIMENTO[0]
  );
  const [pacoteRef, setPacoteRef] = useState('');
  const [pontos, setPontos] = useState(String(PONTOS_PADRAO.comparecimento));
  const [observacoes, setObservacoes] = useState('');

  useEffect(() => {
    const unsubs = [
      subscribeAgendaClinica(setSessoes),
      subscribePacientes((list) => {
        setPacientes(list);
        if (list.length > 0 && !pacienteId) {
          setPacienteId(list[0].id);
        }
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const filtradas = useMemo(() => {
    return sessoes.filter((s) => {
      if (filtroStatus !== 'todas' && s.status !== filtroStatus) return false;
      if (filtroModalidade !== 'todas' && s.modalidade !== filtroModalidade) return false;
      return true;
    });
  }, [sessoes, filtroStatus, filtroModalidade]);

  async function handleConfirmarPresenca(sessao: SessaoAgenda) {
    setBusyId(sessao.id);
    try {
      await confirmarComparecimentoSessao(sessao.id);
      Alert.alert(
        'Comparecimento confirmado',
        `+${sessao.pontosComparecimento} pts creditados para ${sessao.pacienteNome}.`
      );
    } catch (err) {
      Alert.alert('Atenção', err instanceof Error ? err.message : 'Erro ao confirmar presença.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarcarStatus(
    sessaoId: string,
    status: Extract<StatusAgenda, 'falta' | 'cancelada'>
  ) {
    setBusyId(sessaoId);
    try {
      await atualizarStatusSessao(sessaoId, status);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Falha ao atualizar status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCriarSessao() {
    const pac = pacientes.find((p) => p.id === pacienteId) ?? pacientes[0];
    if (!pac) {
      Alert.alert('Sem paciente', 'Cadastre um paciente antes de criar um agendamento.');
      return;
    }

    setSaving(true);
    try {
      await criarSessaoAgenda({
        pacienteId: pac.id,
        pacienteNome: pac.nome,
        dataHora: parseUserDateTimeToIso(dataHoraInput),
        servicoCodigo,
        modalidade,
        pacoteSessaoRef: servicoCodigo === 'pacote_8_sessoes' ? pacoteRef : '',
        pontosComparecimento: Number(pontos) || PONTOS_PADRAO.comparecimento,
        observacoes,
      });
      setObservacoes('');
      setPacoteRef('');
      setDataHoraInput(formatInputDateTimeDefault(1, 10));
      setModalOpen(false);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Não foi possível agendar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={styles.flex1}>
            <Text style={styles.counterText}>{filtradas.length} atendimento(s) exibido(s)</Text>
          </View>
          <Button
            title="Novo Atendimento"
            compact
            onPress={() => setModalOpen(true)}
            icon={<Plus size={ICON_SIZE.xs} color={COLORS.white} />}
          />
        </View>

        <SegmentedTabs<FiltroStatus>
          scrollable
          value={filtroStatus}
          onChange={setFiltroStatus}
          options={[
            { value: 'todas', label: 'Todos' },
            { value: 'agendada', label: 'Agendadas' },
            { value: 'compareceu', label: 'Compareceu' },
            { value: 'falta', label: 'Faltas' },
            { value: 'cancelada', label: 'Canceladas' },
          ]}
        />

        <SegmentedTabs<string>
          scrollable
          value={filtroModalidade}
          onChange={setFiltroModalidade}
          options={[
            { value: 'todas', label: 'Todas modalidades' },
            ...MODALIDADES_ATENDIMENTO.map((m) => ({ value: m, label: m })),
          ]}
        />

        {filtradas.length === 0 ? (
          <EmptyState
            title="Nenhum atendimento encontrado"
            description="Crie um novo atendimento ou altere os filtros selecionados."
          />
        ) : (
          filtradas.map((sessao) => (
            <Card key={sessao.id} style={styles.sessionCard}>
              <View style={styles.rowBetween}>
                <View style={styles.patientRow}>
                  <User size={ICON_SIZE.sm} color={COLORS.primaryDark} />
                  <Text style={styles.patientName}>{sessao.pacienteNome}</Text>
                </View>
                <Badge label={getStatusAgendaLabel(sessao.status)} tone={statusTone(sessao.status)} />
              </View>

              <View style={styles.metaRow}>
                <Calendar size={ICON_SIZE.xs} color={COLORS.textMuted} />
                <Text style={styles.metaText}>{formatDateTimeBR(sessao.dataHora)}</Text>
              </View>

              <View style={styles.serviceBox}>
                <Text style={styles.serviceTitle}>
                  {sessao.servicoNome}
                  {sessao.pacoteSessaoRef ? ` (${sessao.pacoteSessaoRef})` : ''}
                </Text>
                <Text style={styles.modalityText}>{sessao.modalidade}</Text>
                <View style={styles.pricePointsRow}>
                  <View style={styles.inlineMeta}>
                    <Banknote size={ICON_SIZE.xs} color={COLORS.primaryDark} />
                    <Text style={styles.priceText}>{formatBRL(sessao.valorReferencia)}</Text>
                  </View>
                  <View style={styles.inlineMeta}>
                    <Award size={ICON_SIZE.xs} color={COLORS.accent} />
                    <Text style={styles.pointsText}>
                      {sessao.pontosCreditados
                        ? `+${sessao.pontosComparecimento} pts creditados`
                        : `+${sessao.pontosComparecimento} pts ao confirmar`}
                    </Text>
                  </View>
                </View>
              </View>

              {sessao.observacoes ? (
                <Text style={styles.obsText}>{sessao.observacoes}</Text>
              ) : null}

              {sessao.status === 'agendada' ? (
                <View style={styles.actionsRow}>
                  <Button
                    title={`Confirmar comparecimento (+${sessao.pontosComparecimento} pts)`}
                    compact
                    variant="primary"
                    loading={busyId === sessao.id}
                    style={styles.flex1}
                    onPress={() => handleConfirmarPresenca(sessao)}
                    icon={<CheckCircle2 size={ICON_SIZE.xs} color={COLORS.white} />}
                  />
                  <TouchableOpacity
                    style={styles.secondaryAction}
                    disabled={busyId === sessao.id}
                    onPress={() => handleMarcarStatus(sessao.id, 'falta')}
                  >
                    <Text style={styles.secondaryActionText}>Falta</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.dangerAction}
                    disabled={busyId === sessao.id}
                    onPress={() => handleMarcarStatus(sessao.id, 'cancelada')}
                  >
                    <XCircle size={ICON_SIZE.sm} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              ) : null}
            </Card>
          ))
        )}
      </ScrollView>

      <ModalSheet
        visible={modalOpen}
        title="Agendar Atendimento"
        onClose={() => setModalOpen(false)}
      >
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Paciente *</Text>
          <View style={styles.chipsWrap}>
            {pacientes.map((pac) => {
              const selected = (pacienteId || pacientes[0]?.id) === pac.id;
              return (
                <TouchableOpacity
                  key={pac.id}
                  onPress={() => setPacienteId(pac.id)}
                  style={[styles.chip, selected && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                    {pac.nome}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Input
          label="Data e Hora (AAAA-MM-DD HH:mm ou DD/MM/AAAA HH:mm)"
          value={dataHoraInput}
          onChangeText={setDataHoraInput}
          placeholder="2026-12-10 10:00"
        />

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Serviço e Preço de Referência *</Text>
          <View style={styles.stackGap}>
            {SERVICOS_CLINICA.map((serv) => {
              const selected = serv.codigo === servicoCodigo;
              return (
                <TouchableOpacity
                  key={serv.codigo}
                  onPress={() => setServicoCodigo(serv.codigo)}
                  style={[styles.serviceOption, selected && styles.serviceOptionActive]}
                >
                  <View style={styles.flex1}>
                    <Text style={[styles.optTitle, selected && styles.optTextActive]}>
                      {serv.nome}
                    </Text>
                    <Text style={[styles.optSub, selected && styles.optTextActive]}>
                      {serv.unidade}
                    </Text>
                  </View>
                  <Text style={[styles.optPrice, selected && styles.optTextActive]}>
                    {formatBRL(serv.valorReferencia)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {servicoCodigo === 'pacote_8_sessoes' ? (
          <Input
            label="Sessão do Pacote (opcional)"
            placeholder="Ex.: 4/8"
            value={pacoteRef}
            onChangeText={setPacoteRef}
          />
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Modalidade *</Text>
          <View style={styles.chipsWrap}>
            {MODALIDADES_ATENDIMENTO.map((mod) => {
              const selected = mod === modalidade;
              return (
                <TouchableOpacity
                  key={mod}
                  onPress={() => setModalidade(mod)}
                  style={[styles.chip, selected && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextActive]}>{mod}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Input
          label="Pontos por Comparecimento"
          keyboardType="numeric"
          value={pontos}
          onChangeText={setPontos}
        />

        <Input
          label="Observações"
          multiline
          placeholder="Notas rápidas para a sessão"
          value={observacoes}
          onChangeText={setObservacoes}
        />

        <Button title="Confirmar Agendamento" loading={saving} onPress={handleCriarSessao} />
      </ModalSheet>
    </View>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  flex1: {
    flex: 1,
  },
  counterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sessionCard: {
    gap: SPACING.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  patientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  patientName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  serviceBox: {
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  serviceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalityText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  pricePointsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 8,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  priceText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  pointsText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  obsText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  secondaryAction: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.warningBg,
  },
  secondaryActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.warning,
  },
  dangerAction: {
    padding: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.dangerBg,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  stackGap: {
    gap: 6,
  },
  serviceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    gap: SPACING.sm,
  },
  serviceOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  optSub: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  optPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  optTextActive: {
    color: COLORS.white,
  },
});
