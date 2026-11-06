import type { Reserva } from '@/types/reserva';

import { api } from './api';

/** "Pedir item": o usuário logado pede a doação. */
export function pedirItem(doacaoId: string) {
  return api<Reserva>(`/doacoes/${encodeURIComponent(doacaoId)}/reservas`, { method: 'POST' });
}

/** Pedidos de uma doação; só o doador pode ver. */
export function listarPedidosDaDoacao(doacaoId: string) {
  return api<Reserva[]>(`/doacoes/${encodeURIComponent(doacaoId)}/reservas`);
}

export function buscarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}`);
}

/** O doador escolhe este pedido; os demais pedidos pendentes são encerrados. */
export function confirmarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/confirmar`, { method: 'POST' });
}

/** O doador desfaz a confirmação; a doação volta a ficar disponível. */
export function revogarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/revogar`, { method: 'POST' });
}

/** O receptor desiste do pedido, pendente ou já confirmado. */
export function cancelarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/cancelar`, { method: 'POST' });
}

/** O receptor confirma que recebeu o item. */
export function receberReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/receber`, { method: 'POST' });
}
