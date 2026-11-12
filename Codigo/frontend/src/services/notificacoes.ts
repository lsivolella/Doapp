import type { Notificacao } from '@/types/notificacao';

import { api } from './api';

export function listarNotificacoes(limite = 50) {
  return api<Notificacao[]>(`/notificacoes?limite=${limite}`);
}

export function contarNaoLidas() {
  return api<{ total: number }>('/notificacoes/nao-lidas');
}

export function marcarComoLida(id: string) {
  return api<Notificacao>(`/notificacoes/${encodeURIComponent(id)}/lida`, { method: 'POST' });
}

export function marcarTodasComoLidas() {
  return api<void>('/notificacoes/lidas', { method: 'POST' });
}
