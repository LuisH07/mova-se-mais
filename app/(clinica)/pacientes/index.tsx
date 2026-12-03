import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Award, ChevronRight, Phone, Plus, Search, User } from 'lucide-react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  ModalSheet,
  SegmentedTabs,
} from '@/components/ui';
import {
  ETAPAS_TRATAMENTO,
  FAIXAS_ETARIAS,
  MODALIDADES_ATENDIMENTO,
} from '@/constants/clinica';
import { COLORS, ICON_SIZE, RADIUS, SPACING } from '@/constants/theme';
import { criarPaciente, subscribePacientes } from '@/services/pacientesService';
import { FaixaEtaria, ModalidadeAtendimento, Paciente } from '@/types/models';
import { getFaixaEtariaLabel } from '@/utils/formatters';

type FiltroFaixa = 'todos' | FaixaEtaria;

export default function ClinicaPacientesScreen() {
  const router = useRouter();
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroFaixa, setFiltroFaixa] = useState<FiltroFaixa>('todos');
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form Novo Paciente
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [faixaEtaria, setFaixaEtaria] = useState<FaixaEtaria>('adulto');
  const [telefone, setTelefone] = useState('');
  const [modalidade, setModalidade] = useState<ModalidadeAtendimento>(
    MODALIDADES_ATENDIMENTO[0]
  );

  useEffect(() => {
    return subscribePacientes(setPacientes);
  }, []);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return pacientes.filter((p) => {
      if (filtroFaixa !== 'todos' && p.faixaEtaria !== filtroFaixa) return false;
      if (q && !p.nome.toLowerCase().includes(q) && !p.modalidadePrincipal.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [pacientes, busca, filtroFaixa]);

  async function handleCriarPaciente() {
    if (!nome.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o nome completo do paciente.');
      return;
    }
    const idadeNum = Number(idade);
    if (!Number.isFinite(idadeNum) || idadeNum <= 0 || idadeNum > 120) {
      Alert.alert('Idade inválida', 'Informe uma idade válida entre 1 e 120.');
      return;
    }

    setSaving(true);
    try {
      await criarPaciente({
        nome,
        idade: idadeNum,
        faixaEtaria,
        telefone,
        modalidadePrincipal: modalidade,
        etapaAtual: ETAPAS_TRATAMENTO[0],
        semanaAtual: 1,
      });
      setNome('');
      setIdade('');
      setTelefone('');
      setFaixaEtaria('adulto');
      setModalidade(MODALIDADES_ATENDIMENTO[0]);
      setModalVisible(false);
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Não foi possível cadastrar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topActions}>
          <View style={styles.searchWrap}>
            <Search size={ICON_SIZE.sm} color={COLORS.textMuted} style={styles.searchIcon} />
            <Input
              placeholder="Buscar paciente ou modalidade..."
              value={busca}
              onChangeText={setBusca}
              style={styles.searchInput}
            />
          </View>
          <Button
            title="Novo"
            compact
            onPress={() => setModalVisible(true)}
            icon={<Plus size={ICON_SIZE.sm} color={COLORS.white} />}
          />
        </View>

        <SegmentedTabs<FiltroFaixa>
          value={filtroFaixa}
          onChange={setFiltroFaixa}
          options={[
            { value: 'todos', label: 'Todos' },
            { value: 'crianca', label: 'Crianças' },
            { value: 'adulto', label: 'Adultos' },
            { value: 'idoso', label: 'Idosos' },
          ]}
        />

        {filtrados.length === 0 ? (
          <EmptyState
            title="Nenhum paciente encontrado"
            description="Cadastre um novo paciente ou ajuste os filtros acima."
          />
        ) : (
          filtrados.map((pac) => (
            <TouchableOpacity
              key={pac.id}
              activeOpacity={0.82}
              onPress={() => router.push(`/(clinica)/pacientes/${pac.id}`)}
            >
              <Card style={styles.patientCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatar}>
                    <User size={ICON_SIZE.md} color={COLORS.primaryDark} />
                  </View>
                  <View style={styles.infoMain}>
                    <Text style={styles.name}>{pac.nome}</Text>
                    <Text style={styles.subInfo}>
                      {pac.idade} anos • {pac.modalidadePrincipal}
                    </Text>
                  </View>
                  <ChevronRight size={ICON_SIZE.md} color={COLORS.textMuted} />
                </View>

                <View style={styles.badgesRow}>
                  <Badge label={getFaixaEtariaLabel(pac.faixaEtaria)} tone="info" />
                  <Badge label={`Semana ${pac.semanaAtual}`} tone="primary" />
                  <Badge label={pac.ativo ? 'Ativo' : 'Inativo'} tone={pac.ativo ? 'success' : 'neutral'} />
                </View>

                <View style={styles.footerRow}>
                  <View style={styles.metaItem}>
                    <Award size={ICON_SIZE.xs} color={COLORS.accent} />
                    <Text style={styles.pointsText}>{pac.pontosSaldo} pts</Text>
                  </View>
                  {pac.telefone ? (
                    <View style={styles.metaItem}>
                      <Phone size={ICON_SIZE.xs} color={COLORS.textMuted} />
                      <Text style={styles.phoneText}>{pac.telefone}</Text>
                    </View>
                  ) : null}
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <ModalSheet
        visible={modalVisible}
        title="Cadastrar Novo Paciente"
        onClose={() => setModalVisible(false)}
      >
        <Input
          label="Nome completo *"
          placeholder="Ex.: Ana Paula Souza"
          value={nome}
          onChangeText={setNome}
        />
        <Input
          label="Idade *"
          placeholder="Ex.: 35"
          keyboardType="numeric"
          value={idade}
          onChangeText={setIdade}
        />

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Faixa Etária</Text>
          <SegmentedTabs<FaixaEtaria>
            value={faixaEtaria}
            onChange={setFaixaEtaria}
            options={FAIXAS_ETARIAS}
          />
        </View>

        <Input
          label="Telefone / WhatsApp"
          placeholder="(82) 99999-0000"
          keyboardType="phone-pad"
          value={telefone}
          onChangeText={setTelefone}
        />

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Modalidade Principal</Text>
          <View style={styles.modalitiesList}>
            {MODALIDADES_ATENDIMENTO.map((mod) => {
              const selected = mod === modalidade;
              return (
                <TouchableOpacity
                  key={mod}
                  onPress={() => setModalidade(mod)}
                  style={[styles.choiceChip, selected && styles.choiceChipActive]}
                >
                  <Text style={[styles.choiceText, selected && styles.choiceTextActive]}>
                    {mod}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Button
          title="Salvar Paciente"
          loading={saving}
          onPress={handleCriarPaciente}
        />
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
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchWrap: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    paddingLeft: 36,
  },
  patientCard: {
    gap: SPACING.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoMain: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  subInfo: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pointsText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
  },
  phoneText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalitiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
  },
  choiceChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  choiceText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  choiceTextActive: {
    color: COLORS.white,
  },
});
