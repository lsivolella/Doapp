import type { Combinacao } from '@/types/combinacao';
import type { Reserva } from '@/types/reserva';

import { api } from './api';

/** Sugestões do usuário logado, urgentes primeiro; `solicitacaoId` restringe a um pedido dele. */
export function listarSugestoes(solicitacaoId?: string) {
  const filtro = solicitacaoId ? `?solicitacaoId=${encodeURIComponent(solicitacaoId)}` : '';
  return api<Combinacao[]>(`/combinacoes${filtro}`);
}

/** Aceita a sugestão, o que cria o pedido de reserva da doação. */
export function aceitarSugestao(id: string) {
  return api<Reserva>(`/combinacoes/${encodeURIComponent(id)}/aceitar`, { method: 'POST' });
}

/** Recusa a sugestão; ela não volta a aparecer. */
export function recusarSugestao(id: string) {
  return api<void>(`/combinacoes/${encodeURIComponent(id)}/recusar`, { method: 'POST' });
}
