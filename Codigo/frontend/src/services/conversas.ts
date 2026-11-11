import type { Conversa, InicioConversa, Mensagem } from '@/types/conversa';

import { api } from './api';

/** Começa a conversa sobre o item ou devolve a que já existe entre as duas pessoas. */
export function iniciarConversa(inicio: InicioConversa) {
  return api<Conversa>('/conversas', { method: 'POST', body: inicio });
}

/** Conversas do usuário logado que já têm mensagens, das mais recentes para as mais antigas. */
export function listarConversas() {
  return api<Conversa[]>('/conversas');
}

export function buscarConversa(id: string) {
  return api<Conversa>(`/conversas/${encodeURIComponent(id)}`);
}

/** Mensagens em ordem de envio. Com `desde`, só as enviadas a partir desse instante (consulta periódica). */
export function listarMensagens(conversaId: string, desde?: string) {
  const consulta = desde ? `?desde=${encodeURIComponent(desde)}` : '';
  return api<Mensagem[]>(`/conversas/${encodeURIComponent(conversaId)}/mensagens${consulta}`);
}

export function enviarMensagem(conversaId: string, conteudo: string) {
  return api<Mensagem>(`/conversas/${encodeURIComponent(conversaId)}/mensagens`, { method: 'POST', body: { conteudo } });
}

/** Marca como lidas as mensagens que a outra pessoa enviou. */
export function marcarComoLidas(conversaId: string) {
  return api<void>(`/conversas/${encodeURIComponent(conversaId)}/leitura`, { method: 'POST' });
}

export function contarNaoLidas() {
  return api<{ total: number }>('/conversas/nao-lidas');
}
