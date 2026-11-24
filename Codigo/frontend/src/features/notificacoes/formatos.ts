import { hora } from '@/features/bate-papo/horarios';
import type { Notificacao } from '@/types/notificacao';

const DIA_DA_SEMANA = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const DIA_E_MES = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });

export type Grupo = 'Hoje' | 'Esta semana' | 'Anteriores';

function diasAtras(data: Date, agora: Date) {
  const inicio = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((inicio(agora) - inicio(data)) / 86_400_000);
}

export function grupoDa(dataIso: string, agora = new Date()): Grupo {
  const dias = diasAtras(new Date(dataIso), agora);
  if (dias === 0) return 'Hoje';
  return dias < 7 ? 'Esta semana' : 'Anteriores';
}

export function agrupar(notificacoes: Notificacao[], agora = new Date()) {
  const grupos = new Map<Grupo, Notificacao[]>();
  for (const notificacao of notificacoes) {
    const grupo = grupoDa(notificacao.dataHora, agora);
    grupos.set(grupo, [...(grupos.get(grupo) ?? []), notificacao]);
  }
  return [...grupos];
}

export function quando(dataIso: string, agora = new Date()) {
  const data = new Date(dataIso);
  const dias = diasAtras(data, agora);
  if (dias === 0) {
    const minutos = Math.floor((agora.getTime() - data.getTime()) / 60_000);
    if (minutos < 1) return 'agora';
    return minutos < 60 ? `há ${minutos} min` : hora(dataIso);
  }
  if (dias < 7) return DIA_DA_SEMANA.format(data).replace('.', '');
  return DIA_E_MES.format(data);
}

export function rotuloDaAcao({ tipo, link }: Notificacao) {
  if (!link) return null;
  if (link.startsWith('/bate-papo')) return 'Responder';
  if (tipo === 'COMBINACAO') return 'Ver sugestão';
  if (link.startsWith('/doacoes')) return 'Ver doação';
  if (link.startsWith('/reservas')) return 'Ver detalhes';
  return 'Ver pedido';
}
