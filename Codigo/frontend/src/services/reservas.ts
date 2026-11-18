import type { Reserva } from '@/types/reserva';

import { api } from './api';

export function pedirItem(doacaoId: string) {
  return api<Reserva>(`/doacoes/${encodeURIComponent(doacaoId)}/reservas`, { method: 'POST' });
}

export function listarPedidosDaDoacao(doacaoId: string) {
  return api<Reserva[]>(`/doacoes/${encodeURIComponent(doacaoId)}/reservas`);
}

export function buscarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}`);
}

export function confirmarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/confirmar`, { method: 'POST' });
}

export function revogarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/revogar`, { method: 'POST' });
}

export function cancelarReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/cancelar`, { method: 'POST' });
}

export function receberReserva(id: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/receber`, { method: 'POST' });
}

export function entregarComCodigo(id: string, codigo: string) {
  return api<Reserva>(`/reservas/${encodeURIComponent(id)}/entregar`, { method: 'POST', body: { codigo } });
}
