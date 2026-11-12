import type { Combinacao } from '@/types/combinacao';
import type { Reserva } from '@/types/reserva';

import { api } from './api';

export function listarSugestoes(solicitacaoId?: string) {
  const filtro = solicitacaoId ? `?solicitacaoId=${encodeURIComponent(solicitacaoId)}` : '';
  return api<Combinacao[]>(`/combinacoes${filtro}`);
}

export function aceitarSugestao(id: string) {
  return api<Reserva>(`/combinacoes/${encodeURIComponent(id)}/aceitar`, { method: 'POST' });
}

export function recusarSugestao(id: string) {
  return api<void>(`/combinacoes/${encodeURIComponent(id)}/recusar`, { method: 'POST' });
}
