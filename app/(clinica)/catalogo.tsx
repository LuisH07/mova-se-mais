import React, { useEffect, useState } from 'react';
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
  Calendar,
  CheckCircle2,
  Gift,
  HeartHandshake,
  MapPin,
  Package,
  Plus,
  Trash2,
  Users,
} from 'lucide-react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  ModalSheet,
  SectionHeader,
  SegmentedTabs,
} from '@/components/ui';
import { CATEGORIAS_RECOMPENSA, TIPOS_COMUNIDADE } from '@/constants/clinica';
import { COLORS, ICON_SIZE, RADIUS, SPACING } from '@/constants/theme';
import {
  alternarStatusEvento,
  criarComunidadeEvento,
  excluirComunidadeEvento,
  subscribeComunidadeEventos,
} from '@/services/comunidadeService';
import {
  alternarDisponibilidadeRecompensa,
  criarRecompensa,
  excluirRecompensa,
  marcarResgateEntregue,
  subscribeRecompensas,
  subscribeTodosResgates,
} from '@/services/recompensasService';
import {
  CategoriaRecompensa,
  ComunidadeEvento,
  Recompensa,
  Resgate,
  TipoComunidade,
} from '@/types/models';
import {
  formatDateTimeBR,
  formatInputDateTimeDefault,
  getCategoriaRecompensaLabel,
  getStatusResgateLabel,
  getTipoComunidadeLabel,
  parseUserDateTimeToIso,
} from '@/utils/formatters';

type TabCatalogo = 'recompensas' | 'entregas' | 'comunidade';
type FiltroEntrega = 'todos' | 'solicitado' | 'entregue';

export default function ClinicaCatalogoScreen() {
  const [tab, setTab] = useState<TabCatalogo>('recompensas');
  const [filtroEntrega, setFiltroEntrega] = useState<FiltroEntrega>('todos');
  const [recompensas, setRecompensas] = useState<Recompensa[]>([]);
  const [resgates, setResgates] = useState<Resgate[]>([]);
  const [eventos, setEventos] = useState<ComunidadeEvento[]>([]);
  const [saving, setSaving] = useState(false);

  // Modal Recompensa
  const [recModal, setRecModal] = useState(false);
  const [recTitulo, setRecTitulo] = useState('');
  const [recDesc, setRecDesc] = useState('');
  const [recCat, setRecCat] = useState<CategoriaRecompensa>('brinde');
  const [recCusto, setRecCusto] = useState('100');
  const [recEstoque, setRecEstoque] = useState('10');

  // Modal Evento Comunidade
  const [evModal, setEvModal] = useState(false);
  const [evTitulo, setEvTitulo] = useState('');
  const [evTipo, setEvTipo] = useState<TipoComunidade>('evento');
  const [evData, setEvData] = useState(formatInputDateTimeDefault(5, 9));
  const [evLocal, setEvLocal] = useState('Clínica MOVA-SE+');
  const [evDesc, setEvDesc] = useState('');

  useEffect(() => {
    const unsubs = [
      subscribeRecompensas(setRecompensas),
      subscribeTodosResgates(setResgates),
      subscribeComunidadeEventos(setEventos),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  async function handleCriarRecompensa() {
    if (!recTitulo.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome da recompensa.');
      return;
    }
    setSaving(true);
    try {
      const estoqueParsed = recEstoque.trim() === '' ? null : Number(recEstoque);
      await criarRecompensa({
        titulo: recTitulo,
        descricao: recDesc,
        categoria: recCat,
        custoPontos: Number(recCusto) || 100,
        estoque: Number.isFinite(estoqueParsed) ? estoqueParsed : null,
      });
      setRecTitulo('');
      setRecDesc('');
      setRecCusto('100');
      setRecEstoque('10');
      setRecModal(false);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Falha ao salvar recompensa.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCriarEvento() {
    if (!evTitulo.trim() || !evLocal.trim()) {
      Alert.alert('Campos obrigatórios', 'Informe título e local da atividade.');
      return;
    }
    setSaving(true);
    try {
      await criarComunidadeEvento({
        titulo: evTitulo,
        tipo: evTipo,
        dataHora: parseUserDateTimeToIso(evData),
        local: evLocal,
        descricao: evDesc,
      });
      setEvTitulo('');
      setEvDesc('');
      setEvData(formatInputDateTimeDefault(5, 9));
      setEvModal(false);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Falha ao publicar atividade.');
    } finally {
      setSaving(false);
    }
  }

  const resgatesFiltrados = resgates.filter((r) => {
    if (filtroEntrega === 'todos') return true;
    return r.status === filtroEntrega;
  });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SegmentedTabs<TabCatalogo>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'recompensas', label: 'Recompensas' },
            { value: 'entregas', label: `Entregas (${resgates.filter((r) => r.status === 'solicitado').length})` },
            { value: 'comunidade', label: 'Comunidade' },
          ]}
        />

        {tab === 'recompensas' ? (
          <View style={styles.stack}>
            <SectionHeader
              title="Catálogo de Recompensas"
              subtitle="Brindes, faixas elásticas e descontos em serviços"
              icon={<Gift size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
              right={
                <Button
                  title="Nova"
                  compact
                  onPress={() => setRecModal(true)}
                  icon={<Plus size={ICON_SIZE.xs} color={COLORS.white} />}
                />
              }
            />
            {recompensas.length === 0 ? (
              <EmptyState title="Nenhuma recompensa cadastrada" />
            ) : (
              recompensas.map((rec) => (
                <Card key={rec.id} style={styles.cardGap}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.itemTitle, styles.flex1]}>{rec.titulo}</Text>
                    <Badge
                      label={rec.disponivel ? 'Disponível' : 'Pausada'}
                      tone={rec.disponivel ? 'success' : 'neutral'}
                    />
                  </View>
                  {rec.descricao ? <Text style={styles.bodyText}>{rec.descricao}</Text> : null}
                  <View style={styles.badgesRow}>
                    <Badge label={getCategoriaRecompensaLabel(rec.categoria)} tone="info" />
                    <Badge label={`${rec.custoPontos} pts`} tone="gold" />
                    <Badge
                      label={rec.estoque === null ? 'Estoque livre' : `Estoque: ${rec.estoque}`}
                      tone="neutral"
                    />
                  </View>
                  <View style={styles.rowBetween}>
                    <Button
                      title={rec.disponivel ? 'Pausar' : 'Ativar'}
                      compact
                      variant="outline"
                      onPress={() => alternarDisponibilidadeRecompensa(rec.id, !rec.disponivel)}
                    />
                    <TouchableOpacity
                      style={styles.iconDangerBtn}
                      onPress={() => excluirRecompensa(rec.id)}
                    >
                      <Trash2 size={ICON_SIZE.sm} color={COLORS.danger} />
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </View>
        ) : null}

        {tab === 'entregas' ? (
          <View style={styles.stack}>
            <SectionHeader
              title="Controle de Resgates e Entregas"
              subtitle="Confirme a entrega dos benefícios resgatados pelos pacientes"
              icon={<Package size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
            />
            <SegmentedTabs<FiltroEntrega>
              value={filtroEntrega}
              onChange={setFiltroEntrega}
              options={[
                { value: 'todos', label: 'Todos' },
                { value: 'solicitado', label: 'Solicitados' },
                { value: 'entregue', label: 'Entregues' },
              ]}
            />
            {resgatesFiltrados.length === 0 ? (
              <EmptyState title="Nenhum resgate neste filtro" />
            ) : (
              resgatesFiltrados.map((res) => (
                <Card key={res.id} style={styles.cardGap}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.itemTitle, styles.flex1]}>{res.recompensaTitulo}</Text>
                    <Badge
                      label={getStatusResgateLabel(res.status)}
                      tone={res.status === 'entregue' ? 'success' : 'warning'}
                    />
                  </View>
                  <Text style={styles.bodyText}>Paciente: {res.pacienteNome}</Text>
                  <View style={styles.rowBetween}>
                    <View style={styles.inlineMeta}>
                      <Award size={ICON_SIZE.xs} color={COLORS.accent} />
                      <Text style={styles.pointsText}>{res.pontosGastos} pts</Text>
                    </View>
                    <Text style={styles.metaText}>{formatDateTimeBR(res.data)}</Text>
                  </View>
                  {res.status === 'solicitado' ? (
                    <Button
                      title="Marcar como entregue"
                      compact
                      variant="primary"
                      onPress={() => marcarResgateEntregue(res.id)}
                      icon={<CheckCircle2 size={ICON_SIZE.xs} color={COLORS.white} />}
                    />
                  ) : (
                    <Text style={styles.deliveredText}>
                      Entregue em {formatDateTimeBR(res.entregueEm)}
                    </Text>
                  )}
                </Card>
              ))
            )}
          </View>
        ) : null}

        {tab === 'comunidade' ? (
          <View style={styles.stack}>
            <SectionHeader
              title="Comunidade MOVA-SE+"
              subtitle="Eventos, campanhas preventivas e grupos funcionais"
              icon={<HeartHandshake size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
              right={
                <Button
                  title="Publicar"
                  compact
                  onPress={() => setEvModal(true)}
                  icon={<Plus size={ICON_SIZE.xs} color={COLORS.white} />}
                />
              }
            />
            {eventos.length === 0 ? (
              <EmptyState title="Nenhuma atividade da Comunidade publicada" />
            ) : (
              eventos.map((ev) => (
                <Card key={ev.id} style={styles.cardGap}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.itemTitle, styles.flex1]}>{ev.titulo}</Text>
                    <Badge
                      label={ev.ativo ? 'Aberto' : 'Encerrado'}
                      tone={ev.ativo ? 'success' : 'neutral'}
                    />
                  </View>
                  <View style={styles.badgesRow}>
                    <Badge label={getTipoComunidadeLabel(ev.tipo)} tone="info" />
                    <View style={styles.inlineMeta}>
                      <Users size={ICON_SIZE.xs} color={COLORS.primaryDark} />
                      <Text style={styles.metaText}>
                        {ev.participantesIds?.length ?? 0} interessado(s)
                      </Text>
                    </View>
                  </View>
                  <View style={styles.inlineMeta}>
                    <Calendar size={ICON_SIZE.xs} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>{formatDateTimeBR(ev.dataHora)}</Text>
                  </View>
                  <View style={styles.inlineMeta}>
                    <MapPin size={ICON_SIZE.xs} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>{ev.local}</Text>
                  </View>
                  {ev.descricao ? <Text style={styles.bodyText}>{ev.descricao}</Text> : null}
                  <View style={styles.rowBetween}>
                    <Button
                      title={ev.ativo ? 'Encerrar' : 'Reabrir'}
                      compact
                      variant="outline"
                      onPress={() => alternarStatusEvento(ev.id, !ev.ativo)}
                    />
                    <TouchableOpacity
                      style={styles.iconDangerBtn}
                      onPress={() => excluirComunidadeEvento(ev.id)}
                    >
                      <Trash2 size={ICON_SIZE.sm} color={COLORS.danger} />
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </View>
        ) : null}
      </ScrollView>

      {/* Modal Nova Recompensa */}
      <ModalSheet
        visible={recModal}
        title="Cadastrar Recompensa"
        onClose={() => setRecModal(false)}
      >
        <Input
          label="Título *"
          placeholder="Ex.: Faixa elástica terapêutica"
          value={recTitulo}
          onChangeText={setRecTitulo}
        />
        <Input
          label="Descrição"
          multiline
          placeholder="Detalhes sobre o benefício e retirada na clínica"
          value={recDesc}
          onChangeText={setRecDesc}
        />
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Categoria</Text>
          <SegmentedTabs<CategoriaRecompensa>
            scrollable
            value={recCat}
            onChange={setRecCat}
            options={CATEGORIAS_RECOMPENSA}
          />
        </View>
        <Input
          label="Custo em Pontos *"
          keyboardType="numeric"
          value={recCusto}
          onChangeText={setRecCusto}
        />
        <Input
          label="Estoque (deixe vazio para ilimitado)"
          keyboardType="numeric"
          value={recEstoque}
          onChangeText={setRecEstoque}
        />
        <Button title="Salvar Recompensa" loading={saving} onPress={handleCriarRecompensa} />
      </ModalSheet>

      {/* Modal Novo Evento Comunidade */}
      <ModalSheet
        visible={evModal}
        title="Nova Atividade — Comunidade MOVA-SE+"
        onClose={() => setEvModal(false)}
      >
        <Input
          label="Título *"
          placeholder="Ex.: Caminhada Preventiva"
          value={evTitulo}
          onChangeText={setEvTitulo}
        />
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Tipo</Text>
          <SegmentedTabs<TipoComunidade>
            value={evTipo}
            onChange={setEvTipo}
            options={TIPOS_COMUNIDADE}
          />
        </View>
        <Input
          label="Data e Hora (AAAA-MM-DD HH:mm)"
          value={evData}
          onChangeText={setEvData}
        />
        <Input
          label="Local *"
          placeholder="Ex.: Clínica MOVA-SE+ — Sala Funcional"
          value={evLocal}
          onChangeText={setEvLocal}
        />
        <Input
          label="Descrição"
          multiline
          placeholder="Objetivo, orientações e público convidado"
          value={evDesc}
          onChangeText={setEvDesc}
        />
        <Button title="Publicar na Comunidade" loading={saving} onPress={handleCriarEvento} />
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
  bodyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  pointsText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
  },
  deliveredText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
  },
  iconDangerBtn: {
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
});
