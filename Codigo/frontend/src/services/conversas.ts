import type { Conversa, InicioConversa, Mensagem } from '@/types/conversa';

import { api } from './api';

export function iniciarConversa(inicio: InicioConversa) {
  return api<Conversa>('/conversas', { method: 'POST', body: inicio });
}

export function listarConversas() {
  return api<Conversa[]>('/conversas');
}

export function buscarConversa(id: string) {
  return api<Conversa>(`/conversas/${encodeURIComponent(id)}`);
}

export function listarMensagens(conversaId: string, desde?: string) {
  const consulta = desde ? `?desde=${encodeURIComponent(desde)}` : '';
  return api<Mensagem[]>(`/conversas/${encodeURIComponent(conversaId)}/mensagens${consulta}`);
}

export function enviarMensagem(conversaId: string, conteudo: string) {
  return api<Mensagem>(`/conversas/${encodeURIComponent(conversaId)}/mensagens`, { method: 'POST', body: { conteudo } });
}

export function marcarComoLidas(conversaId: string) {
  return api<void>(`/conversas/${encodeURIComponent(conversaId)}/leitura`, { method: 'POST' });
}

export function contarNaoLidas() {
  return api<{ total: number }>('/conversas/nao-lidas');
}
