import {
  CategoriaExtrato,
  CategoriaRecompensa,
  FaixaEtaria,
  StatusAgenda,
  StatusResgate,
  TipoComunidade,
} from '@/types/models';

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `R$ ${safe.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function formatDateBR(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function formatDateTimeBR(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${d}/${m}/${y} às ${hh}:${mm}`;
}

export function getFaixaEtariaLabel(faixa: FaixaEtaria): string {
  switch (faixa) {
    case 'crianca':
      return 'Criança';
    case 'adulto':
      return 'Adulto';
    case 'idoso':
      return 'Idoso';
  }
}

export function getStatusAgendaLabel(status: StatusAgenda): string {
  switch (status) {
    case 'agendada':
      return 'Agendada';
    case 'compareceu':
      return 'Compareceu';
    case 'falta':
      return 'Falta';
    case 'cancelada':
      return 'Cancelada';
  }
}

export function getStatusResgateLabel(status: StatusResgate): string {
  return status === 'entregue' ? 'Entregue' : 'Solicitado';
}

export function getCategoriaExtratoLabel(categoria: CategoriaExtrato): string {
  switch (categoria) {
    case 'comparecimento':
      return 'Comparecimento';
    case 'exercicio':
      return 'Exercício em casa';
    case 'meta':
      return 'Meta cumprida';
    case 'avaliacao_funcional':
      return 'Avaliação funcional';
    case 'semana_concluida':
      return 'Semana concluída';
    case 'etapa_alcancada':
      return 'Etapa alcançada';
    case 'resgate':
      return 'Resgate';
  }
}

export function getCategoriaRecompensaLabel(categoria: CategoriaRecompensa): string {
  switch (categoria) {
    case 'brinde':
      return 'Brinde';
    case 'acessorio':
      return 'Acessório';
    case 'desconto':
      return 'Desconto';
    case 'grupo':
      return 'Grupo';
  }
}

export function getTipoComunidadeLabel(tipo: TipoComunidade): string {
  switch (tipo) {
    case 'evento':
      return 'Evento';
    case 'campanha':
      return 'Campanha';
    case 'grupo':
      return 'Grupo funcional';
  }
}

export function formatInputDateTimeDefault(daysOffset = 1, hour = 10): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysOffset);
  dt.setHours(hour, 0, 0, 0);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export function parseUserDateTimeToIso(input: string): string {
  const trimmed = input.trim();
  // Aceita YYYY-MM-DD HH:mm ou YYYY-MM-DDTHH:mm ou DD/MM/YYYY HH:mm
  const brMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})$/);
  if (brMatch) {
    const [, dd, mm, yyyy, hh, min] = brMatch;
    const dt = new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min));
    if (!Number.isNaN(dt.getTime())) return dt.toISOString();
  }
  const normalized = trimmed.replace(' ', 'T');
  const dt = new Date(normalized);
  if (!Number.isNaN(dt.getTime())) return dt.toISOString();
  return new Date().toISOString();
}
