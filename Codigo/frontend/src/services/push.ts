import { api } from './api';

export function buscarChavePush() {
  return api<{ chavePublica: string | null }>('/push/chave');
}

export function inscreverAparelho(inscricao: PushSubscriptionJSON) {
  return api<void>('/push/inscricoes', { method: 'POST', body: inscricao });
}

export function cancelarAparelho(endpoint: string) {
  return api<void>(`/push/inscricoes?endpoint=${encodeURIComponent(endpoint)}`, { method: 'DELETE' });
}
