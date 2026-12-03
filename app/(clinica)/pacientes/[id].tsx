import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Dumbbell,
  Edit3,
  FileText,
  PlayCircle,
  Plus,
  ShieldCheck,
  Target,
  Trash2,
  TrendingUp,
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
import { ETAPAS_TRATAMENTO, PONTOS_PADRAO } from '@/constants/clinica';
import { COLORS, ICON_SIZE, RADIUS, SPACING } from '@/constants/theme';
import {
  concluirMeta,
  criarExercicio,
  criarMeta,
  excluirExercicio,
  excluirMeta,
  subscribeExerciciosPaciente,
  subscribeMetasPaciente,
} from '@/services/atividadesService';
import {
  criarEvolucaoRascunho,
  editarEvolucaoRascunho,
  excluirEvolucao,
  subscribeEvolucoesPaciente,
  validarEPublicarEvolucao,
} from '@/services/evolucoesService';
import {
  atualizarPaciente,
  avancarEtapaTratamento,
  concluirSemanaTratamento,
  registrarAvaliacaoFuncionalComPontos,
  salvarFichaAvaliacao,
  subscribeFichaAvaliacao,
  subscribePacienteById,
} from '@/services/pacientesService';
import { subscribeExtratoPaciente } from '@/services/pontosService';
import {
  Evolucao,
  ExercicioDomiciliar,
  ExtratoPonto,
  FichaAvaliacao,
  MetaTerapeutica,
  Paciente,
} from '@/types/models';
import {
  formatDateBR,
  formatDateTimeBR,
  getCategoriaExtratoLabel,
  getFaixaEtariaLabel,
} from '@/utils/formatters';

type TabProntuario = 'resumo' | 'ficha' | 'evolucoes' | 'plano';
type FiltroEvo = 'todas' | 'rascunho' | 'validada';

export default function PacienteDetalheScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pacienteId = String(id || '');

  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [ficha, setFicha] = useState<FichaAvaliacao | null>(null);
  const [evolucoes, setEvolucoes] = useState<Evolucao[]>([]);
  const [exercicios, setExercicios] = useState<ExercicioDomiciliar[]>([]);
  const [metas, setMetas] = useState<MetaTerapeutica[]>([]);
  const [extrato, setExtrato] = useState<ExtratoPonto[]>([]);

  const [tab, setTab] = useState<TabProntuario>('resumo');
  const [filtroEvo, setFiltroEvo] = useState<FiltroEvo>('todas');
  const [busy, setBusy] = useState(false);

  // Estado Ficha de Avaliação Digital
  const [queixaPrincipal, setQueixaPrincipal] = useState('');
  const [historico, setHistorico] = useState('');
  const [mobilidade, setMobilidade] = useState('');
  const [dorEscala, setDorEscala] = useState('0');
  const [limitacoes, setLimitacoes] = useState('');
  const [observacoesFunc, setObservacoesFunc] = useState('');
  const [objetivos, setObjetivos] = useState('');

  // Modal Etapa
  const [etapaModal, setEtapaModal] = useState(false);
  const [novaEtapa, setNovaEtapa] = useState<string>(ETAPAS_TRATAMENTO[1]);

  // Modal Evolução
  const [evoModal, setEvoModal] = useState(false);
  const [editingEvoId, setEditingEvoId] = useState<string | null>(null);
  const [textoClinico, setTextoClinico] = useState('');
  const [resumoPaciente, setResumoPaciente] = useState('');

  // Modal Exercício
  const [exModal, setExModal] = useState(false);
  const [exTitulo, setExTitulo] = useState('');
  const [exOrientacoes, setExOrientacoes] = useState('');
  const [exFrequencia, setExFrequencia] = useState('1x ao dia');
  const [exVideoUrl, setExVideoUrl] = useState('');
  const [exPontos, setExPontos] = useState('15');

  // Modal Meta
  const [metaModal, setMetaModal] = useState(false);
  const [metaTitulo, setMetaTitulo] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [metaPontos, setMetaPontos] = useState('30');

  useEffect(() => {
    if (!pacienteId) return;
    const unsubs = [
      subscribePacienteById(pacienteId, setPaciente),
      subscribeFichaAvaliacao(pacienteId, (f) => {
        setFicha(f);
        if (f) {
          setQueixaPrincipal(f.queixaPrincipal || '');
          setHistorico(f.historico || '');
          setMobilidade(f.avaliacaoFuncional?.mobilidade || '');
          setDorEscala(String(f.avaliacaoFuncional?.dorEscala ?? 0));
          setLimitacoes(f.avaliacaoFuncional?.limitacoes || '');
          setObservacoesFunc(f.avaliacaoFuncional?.observacoes || '');
          setObjetivos(f.objetivos || '');
        }
      }),
      subscribeEvolucoesPaciente(pacienteId, false, setEvolucoes),
      subscribeExerciciosPaciente(pacienteId, setExercicios),
      subscribeMetasPaciente(pacienteId, setMetas),
      subscribeExtratoPaciente(pacienteId, setExtrato),
    ];
    return () => unsubs.forEach((u) => u());
  }, [pacienteId]);

  if (!paciente) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  async function handleSalvarFicha() {
    setBusy(true);
    try {
      await salvarFichaAvaliacao(pacienteId, {
        queixaPrincipal,
        historico,
        avaliacaoFuncional: {
          mobilidade,
          dorEscala: Number(dorEscala) || 0,
          limitacoes,
          observacoes: observacoesFunc,
        },
        objetivos,
      });
      Alert.alert('Ficha salva', 'A ficha de avaliação digital foi atualizada.');
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao salvar ficha.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAvaliacaoComPontos() {
    setBusy(true);
    try {
      await registrarAvaliacaoFuncionalComPontos(pacienteId);
      Alert.alert(
        'Avaliação registrada',
        `+${PONTOS_PADRAO.avaliacao_funcional} pts creditados ao paciente.`
      );
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Falha na operação.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConcluirSemana() {
    setBusy(true);
    try {
      await concluirSemanaTratamento(pacienteId);
      Alert.alert(
        'Semana concluída',
        `Paciente avançou para a semana seguinte e recebeu +${PONTOS_PADRAO.semana_concluida} pts.`
      );
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Falha na operação.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAvancarEtapa() {
    if (!novaEtapa.trim()) return;
    setBusy(true);
    try {
      await avancarEtapaTratamento(pacienteId, novaEtapa);
      setEtapaModal(false);
      Alert.alert(
        'Etapa alcançada',
        `Etapa atualizada e +${PONTOS_PADRAO.etapa_alcancada} pts creditados.`
      );
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Falha na operação.');
    } finally {
      setBusy(false);
    }
  }

  function openNovaEvolucao() {
    setEditingEvoId(null);
    setTextoClinico('');
    setResumoPaciente('');
    setEvoModal(true);
  }

  function openEditarEvolucao(evo: Evolucao) {
    setEditingEvoId(evo.id);
    setTextoClinico(evo.textoClinico);
    setResumoPaciente(evo.resumoPaciente);
    setEvoModal(true);
  }

  async function handleSalvarEvolucao() {
    if (!textoClinico.trim()) {
      Alert.alert('Campo obrigatório', 'Descreva a evolução fisioterapêutica.');
      return;
    }
    setBusy(true);
    try {
      if (editingEvoId) {
        await editarEvolucaoRascunho(editingEvoId, { textoClinico, resumoPaciente });
      } else {
        await criarEvolucaoRascunho({
          pacienteId,
          pacienteNome: paciente!.nome,
          textoClinico,
          resumoPaciente,
        });
      }
      setEvoModal(false);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao salvar evolução.');
    } finally {
      setBusy(false);
    }
  }

  async function handleValidarEvolucao(evoId: string) {
    Alert.alert(
      'Validar e publicar evolução',
      'Após validada pela fisioterapeuta, esta evolução ficará visível no aplicativo do paciente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Validar e Publicar',
          onPress: async () => {
            try {
              await validarEPublicarEvolucao(evoId);
            } catch (err) {
              Alert.alert('Erro', err instanceof Error ? err.message : 'Falha ao validar.');
            }
          },
        },
      ]
    );
  }

  async function handleCriarExercicio() {
    if (!exTitulo.trim() || !exOrientacoes.trim()) {
      Alert.alert('Campos obrigatórios', 'Informe título e orientações do exercício.');
      return;
    }
    setBusy(true);
    try {
      await criarExercicio({
        pacienteId,
        titulo: exTitulo,
        orientacoes: exOrientacoes,
        frequencia: exFrequencia,
        videoUrl: exVideoUrl,
        pontos: Number(exPontos) || 15,
      });
      setExTitulo('');
      setExOrientacoes('');
      setExFrequencia('1x ao dia');
      setExVideoUrl('');
      setExPontos('15');
      setExModal(false);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao criar exercício.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCriarMeta() {
    if (!metaTitulo.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o título da meta.');
      return;
    }
    setBusy(true);
    try {
      await criarMeta({
        pacienteId,
        titulo: metaTitulo,
        descricao: metaDesc,
        semanaReferencia: paciente!.semanaAtual,
        pontos: Number(metaPontos) || 30,
      });
      setMetaTitulo('');
      setMetaDesc('');
      setMetaPontos('30');
      setMetaModal(false);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro ao criar meta.');
    } finally {
      setBusy(false);
    }
  }

  const evolucoesFiltradas = evolucoes.filter((e) => {
    if (filtroEvo === 'todas') return true;
    return e.status === filtroEvo;
  });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card highlighted style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View style={styles.headerInfo}>
              <Text style={styles.patientName}>{paciente.nome}</Text>
              <Text style={styles.patientSub}>
                {paciente.idade} anos • {getFaixaEtariaLabel(paciente.faixaEtaria)} •{' '}
                {paciente.modalidadePrincipal}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => atualizarPaciente(paciente.id, { ativo: !paciente.ativo })}
            >
              <Badge label={paciente.ativo ? 'Ativo' : 'Inativo'} tone={paciente.ativo ? 'success' : 'neutral'} />
            </TouchableOpacity>
          </View>

          <View style={styles.statsStrip}>
            <View style={styles.stripItem}>
              <Award size={ICON_SIZE.sm} color={COLORS.accent} />
              <Text style={styles.stripValue}>{paciente.pontosSaldo} pts</Text>
            </View>
            <View style={styles.stripItem}>
              <TrendingUp size={ICON_SIZE.sm} color={COLORS.primaryDark} />
              <Text style={styles.stripStage} numberOfLines={1}>
                {paciente.etapaAtual} • Sem. {paciente.semanaAtual}
              </Text>
            </View>
          </View>
        </Card>

        <SegmentedTabs<TabProntuario>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'resumo', label: 'Progressão' },
            { value: 'ficha', label: 'Ficha Digital' },
            { value: 'evolucoes', label: 'Evoluções' },
            { value: 'plano', label: 'Metas/Exerc.' },
          ]}
        />

        {tab === 'resumo' ? (
          <View style={styles.sectionStack}>
            <Card style={styles.cardGap}>
              <SectionHeader
                title="Ações Clínicas de Pontuação"
                subtitle="Botões diretos para registrar marcos do tratamento"
                icon={<Award size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
              />
              <Button
                title={`Registrar Avaliação Funcional (+${PONTOS_PADRAO.avaliacao_funcional} pts)`}
                variant="outline"
                loading={busy}
                onPress={handleAvaliacaoComPontos}
                icon={<ClipboardCheck size={ICON_SIZE.sm} color={COLORS.primary} />}
              />
              <Button
                title={`Concluir Semana ${paciente.semanaAtual} (+${PONTOS_PADRAO.semana_concluida} pts)`}
                variant="primary"
                loading={busy}
                onPress={handleConcluirSemana}
                icon={<CheckCircle2 size={ICON_SIZE.sm} color={COLORS.white} />}
              />
              <Button
                title={`Avançar Etapa Clínica (+${PONTOS_PADRAO.etapa_alcancada} pts)`}
                variant="accent"
                loading={busy}
                onPress={() => {
                  setNovaEtapa(paciente.etapaAtual);
                  setEtapaModal(true);
                }}
                icon={<TrendingUp size={ICON_SIZE.sm} color={COLORS.white} />}
              />
            </Card>

            <Card style={styles.cardGap}>
              <SectionHeader
                title="Últimos Lançamentos de Pontos"
                subtitle="Histórico recente do paciente"
              />
              {extrato.length === 0 ? (
                <EmptyState title="Sem lançamentos registrados" />
              ) : (
                extrato.slice(0, 6).map((item) => (
                  <View key={item.id} style={styles.extratoRow}>
                    <View style={styles.flex1}>
                      <Text style={styles.itemTitle}>{item.descricao}</Text>
                      <Text style={styles.itemMeta}>
                        {getCategoriaExtratoLabel(item.categoria)} • {formatDateTimeBR(item.data)}
                      </Text>
                    </View>
                    <Badge
                      label={item.tipo === 'ganho' ? `+${item.pontos} pts` : `-${item.pontos} pts`}
                      tone={item.tipo === 'ganho' ? 'success' : 'warning'}
                    />
                  </View>
                ))
              )}
            </Card>
          </View>
        ) : null}

        {tab === 'ficha' ? (
          <Card style={styles.cardGap}>
            <SectionHeader
              title="Ficha de Avaliação Digital"
              subtitle={
                ficha?.ultimaAvaliacaoEm
                  ? `Última atualização: ${formatDateBR(ficha.ultimaAvaliacaoEm)}`
                  : 'Preencha os dados da avaliação funcional'
              }
              icon={<FileText size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
            />
            <Input
              label="Queixa Principal"
              multiline
              placeholder="Descreva o motivo principal do atendimento"
              value={queixaPrincipal}
              onChangeText={setQueixaPrincipal}
            />
            <Input
              label="Histórico Clínico e Antecedentes"
              multiline
              placeholder="Rotina, lesões prévias, cirurgias, comorbidades"
              value={historico}
              onChangeText={setHistorico}
            />
            <Input
              label="Avaliação Funcional — Mobilidade e Força"
              multiline
              placeholder="Amplitude de movimento, força, marcha, equilíbrio"
              value={mobilidade}
              onChangeText={setMobilidade}
            />
            <Input
              label="Escala de Dor (0 a 10)"
              keyboardType="numeric"
              placeholder="0 a 10"
              value={dorEscala}
              onChangeText={setDorEscala}
            />
            <Input
              label="Limitações Funcionais"
              multiline
              placeholder="Atividades diárias impactadas"
              value={limitacoes}
              onChangeText={setLimitacoes}
            />
            <Input
              label="Observações da Avaliação"
              multiline
              placeholder="Anotações complementares da fisioterapeuta"
              value={observacoesFunc}
              onChangeText={setObservacoesFunc}
            />
            <Input
              label="Objetivos Terapêuticos"
              multiline
              placeholder="Metas clínicas de curto e médio prazo"
              value={objetivos}
              onChangeText={setObjetivos}
            />
            <Button
              title="Salvar Ficha de Avaliação"
              loading={busy}
              onPress={handleSalvarFicha}
              icon={<CheckCircle2 size={ICON_SIZE.sm} color={COLORS.white} />}
            />
          </Card>
        ) : null}

        {tab === 'evolucoes' ? (
          <View style={styles.sectionStack}>
            <View style={styles.rowBetween}>
              <View style={styles.flex1}>
                <SegmentedTabs<FiltroEvo>
                  value={filtroEvo}
                  onChange={setFiltroEvo}
                  options={[
                    { value: 'todas', label: 'Todas' },
                    { value: 'rascunho', label: 'Rascunho' },
                    { value: 'validada', label: 'Validadas' },
                  ]}
                />
              </View>
              <Button
                title="Nova"
                compact
                onPress={openNovaEvolucao}
                icon={<Plus size={ICON_SIZE.xs} color={COLORS.white} />}
              />
            </View>

            {evolucoesFiltradas.length === 0 ? (
              <EmptyState
                title="Nenhuma evolução encontrada"
                description="Crie um rascunho de evolução e valide para liberar ao paciente."
              />
            ) : (
              evolucoesFiltradas.map((evo) => (
                <Card key={evo.id} style={styles.cardGap}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.itemMeta}>{formatDateTimeBR(evo.data)}</Text>
                    <Badge
                      label={evo.validada ? 'Validada e Publicada' : 'Rascunho (Em revisão)'}
                      tone={evo.validada ? 'success' : 'warning'}
                    />
                  </View>

                  <View style={styles.evoBlock}>
                    <Text style={styles.evoLabel}>Registro Técnico (ERP)</Text>
                    <Text style={styles.bodyText}>{evo.textoClinico}</Text>
                  </View>

                  <View style={styles.evoBlock}>
                    <Text style={styles.evoLabel}>Texto para o Paciente</Text>
                    <Text style={styles.bodyText}>{evo.resumoPaciente}</Text>
                  </View>

                  {evo.validada ? (
                    <Text style={styles.validatedFoot}>
                      Validada por {evo.validadaPor} em {formatDateTimeBR(evo.validadaEm)}
                    </Text>
                  ) : (
                    <View style={styles.evoActions}>
                      <Button
                        title="Validar e Publicar"
                        compact
                        variant="primary"
                        style={styles.flex1}
                        onPress={() => handleValidarEvolucao(evo.id)}
                        icon={<ShieldCheck size={ICON_SIZE.xs} color={COLORS.white} />}
                      />
                      <Button
                        title="Editar"
                        compact
                        variant="outline"
                        onPress={() => openEditarEvolucao(evo)}
                        icon={<Edit3 size={ICON_SIZE.xs} color={COLORS.primary} />}
                      />
                      <TouchableOpacity
                        style={styles.iconDangerBtn}
                        onPress={() => excluirEvolucao(evo.id)}
                      >
                        <Trash2 size={ICON_SIZE.sm} color={COLORS.danger} />
                      </TouchableOpacity>
                    </View>
                  )}
                </Card>
              ))
            )}
          </View>
        ) : null}

        {tab === 'plano' ? (
          <View style={styles.sectionStack}>
            <Card style={styles.cardGap}>
              <SectionHeader
                title="Exercícios Domiciliares"
                subtitle="Orientações e link opcional de vídeo"
                icon={<Dumbbell size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
                right={
                  <Button
                    title="Novo"
                    compact
                    onPress={() => setExModal(true)}
                    icon={<Plus size={ICON_SIZE.xs} color={COLORS.white} />}
                  />
                }
              />
              {exercicios.length === 0 ? (
                <EmptyState title="Nenhum exercício prescrito" />
              ) : (
                exercicios.map((ex) => (
                  <View key={ex.id} style={styles.subCard}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.itemTitle, styles.flex1]}>{ex.titulo}</Text>
                      <Badge
                        label={ex.feito ? 'Feito' : `+${ex.pontos} pts`}
                        tone={ex.feito ? 'success' : 'gold'}
                      />
                    </View>
                    <Text style={styles.itemMeta}>Frequência: {ex.frequencia}</Text>
                    <Text style={styles.bodyText}>{ex.orientacoes}</Text>
                    <View style={styles.rowBetween}>
                      {ex.videoUrl ? (
                        <Button
                          title="Abrir vídeo"
                          compact
                          variant="secondary"
                          onPress={() => Linking.openURL(ex.videoUrl!)}
                          icon={<PlayCircle size={ICON_SIZE.xs} color={COLORS.primaryDark} />}
                        />
                      ) : (
                        <View />
                      )}
                      <TouchableOpacity
                        style={styles.iconDangerBtn}
                        onPress={() => excluirExercicio(ex.id)}
                      >
                        <Trash2 size={ICON_SIZE.sm} color={COLORS.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </Card>

            <Card style={styles.cardGap}>
              <SectionHeader
                title="Metas Terapêuticas"
                subtitle="Metas com pontuação definida"
                icon={<Target size={ICON_SIZE.sm} color={COLORS.primaryDark} />}
                right={
                  <Button
                    title="Nova"
                    compact
                    onPress={() => setMetaModal(true)}
                    icon={<Plus size={ICON_SIZE.xs} color={COLORS.white} />}
                  />
                }
              />
              {metas.length === 0 ? (
                <EmptyState title="Nenhuma meta cadastrada" />
              ) : (
                metas.map((meta) => (
                  <View key={meta.id} style={styles.subCard}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.itemTitle, styles.flex1]}>{meta.titulo}</Text>
                      <Badge
                        label={meta.concluida ? 'Concluída' : `+${meta.pontos} pts`}
                        tone={meta.concluida ? 'success' : 'gold'}
                      />
                    </View>
                    {meta.descricao ? <Text style={styles.bodyText}>{meta.descricao}</Text> : null}
                    <View style={styles.rowBetween}>
                      {!meta.concluida ? (
                        <Button
                          title="Marcar cumprida"
                          compact
                          variant="outline"
                          onPress={() => concluirMeta(meta.id)}
                          icon={<CheckCircle2 size={ICON_SIZE.xs} color={COLORS.primary} />}
                        />
                      ) : (
                        <Text style={styles.itemMeta}>
                          Concluída em {formatDateBR(meta.concluidaEm)}
                        </Text>
                      )}
                      <TouchableOpacity
                        style={styles.iconDangerBtn}
                        onPress={() => excluirMeta(meta.id)}
                      >
                        <Trash2 size={ICON_SIZE.sm} color={COLORS.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </Card>
          </View>
        ) : null}
      </ScrollView>

      {/* Modal Avançar Etapa */}
      <ModalSheet
        visible={etapaModal}
        title="Selecionar Nova Etapa Clínica"
        onClose={() => setEtapaModal(false)}
      >
        <View style={styles.chipsStack}>
          {ETAPAS_TRATAMENTO.map((etapa) => {
            const active = novaEtapa === etapa;
            return (
              <TouchableOpacity
                key={etapa}
                onPress={() => setNovaEtapa(etapa)}
                style={[styles.choiceRow, active && styles.choiceRowActive]}
              >
                <Text style={[styles.choiceRowText, active && styles.choiceRowTextActive]}>
                  {etapa}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Input
          label="Ou informe etapa personalizada"
          value={novaEtapa}
          onChangeText={setNovaEtapa}
        />
        <Button
          title={`Confirmar Etapa (+${PONTOS_PADRAO.etapa_alcancada} pts)`}
          loading={busy}
          onPress={handleAvancarEtapa}
        />
      </ModalSheet>

      {/* Modal Evolução */}
      <ModalSheet
        visible={evoModal}
        title={editingEvoId ? 'Editar Rascunho de Evolução' : 'Nova Evolução (Rascunho)'}
        onClose={() => setEvoModal(false)}
      >
        <Text style={styles.modalHelper}>
          A evolução será salva como rascunho para sua revisão. Só ficará visível ao paciente
          quando você clicar em Validar e Publicar.
        </Text>
        <Input
          label="Relato Clínico (Prontuário ERP) *"
          multiline
          placeholder="Condutas realizadas, resposta motora, dor, evolução..."
          value={textoClinico}
          onChangeText={setTextoClinico}
        />
        <Input
          label="Resumo para o Paciente"
          multiline
          placeholder="Mensagem clara sobre o progresso para o paciente ver após validação"
          value={resumoPaciente}
          onChangeText={setResumoPaciente}
        />
        <Button
          title="Salvar Rascunho"
          loading={busy}
          onPress={handleSalvarEvolucao}
        />
      </ModalSheet>

      {/* Modal Novo Exercício */}
      <ModalSheet
        visible={exModal}
        title="Prescrever Exercício Domiciliar"
        onClose={() => setExModal(false)}
      >
        <Input
          label="Título do Exercício *"
          placeholder="Ex.: Elevação de perna estendida"
          value={exTitulo}
          onChangeText={setExTitulo}
        />
        <Input
          label="Orientações (séries, repetições, cuidados) *"
          multiline
          placeholder="Descreva passo a passo como realizar em casa"
          value={exOrientacoes}
          onChangeText={setExOrientacoes}
        />
        <Input
          label="Frequência"
          placeholder="Ex.: 1x ao dia (5x na semana)"
          value={exFrequencia}
          onChangeText={setExFrequencia}
        />
        <Input
          label="Link de Vídeo de Referência (opcional)"
          placeholder="https://..."
          autoCapitalize="none"
          value={exVideoUrl}
          onChangeText={setExVideoUrl}
        />
        <Input
          label="Pontuação ao concluir"
          keyboardType="numeric"
          value={exPontos}
          onChangeText={setExPontos}
        />
        <Button title="Salvar Exercício" loading={busy} onPress={handleCriarExercicio} />
      </ModalSheet>

      {/* Modal Nova Meta */}
      <ModalSheet
        visible={metaModal}
        title="Nova Meta Terapêutica"
        onClose={() => setMetaModal(false)}
      >
        <Input
          label="Título da Meta *"
          placeholder="Ex.: Caminhar 20 min 3x na semana"
          value={metaTitulo}
          onChangeText={setMetaTitulo}
        />
        <Input
          label="Descrição / Critério"
          multiline
          placeholder="Orientações para cumprimento da meta"
          value={metaDesc}
          onChangeText={setMetaDesc}
        />
        <Input
          label="Pontuação ao cumprir"
          keyboardType="numeric"
          value={metaPontos}
          onChangeText={setMetaPontos}
        />
        <Button title="Salvar Meta" loading={busy} onPress={handleCriarMeta} />
      </ModalSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  headerCard: {
    gap: SPACING.sm,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  patientSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.primaryLight,
  },
  stripItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  stripValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.accent,
  },
  stripStage: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    flexShrink: 1,
  },
  sectionStack: {
    gap: SPACING.md,
  },
  cardGap: {
    gap: SPACING.md,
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
  extratoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  itemMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  bodyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  evoBlock: {
    gap: 4,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
  },
  evoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  validatedFoot: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.success,
  },
  evoActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconDangerBtn: {
    padding: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.dangerBg,
  },
  subCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    gap: 6,
  },
  chipsStack: {
    gap: 8,
  },
  choiceRow: {
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
  },
  choiceRowActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  choiceRowText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  choiceRowTextActive: {
    color: COLORS.white,
  },
  modalHelper: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
});
