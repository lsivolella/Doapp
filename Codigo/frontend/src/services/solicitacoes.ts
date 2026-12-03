import type { Foto } from '@/types/doacao';
import type { Solicitacao, SolicitacaoRequisicao, Urgencia } from '@/types/solicitacao';

import { api } from './api';

export function listarSolicitacoes(limite = 20) {
  return api<Solicitacao[]>(`/solicitacoes?limite=${limite}`);
}

export type FiltrosBuscaSolicitacao = {
  q?: string;
  categoriaId?: string;
  cidade?: string;
  urgencia?: Urgencia;
};

export function buscarSolicitacoes(filtros: FiltrosBuscaSolicitacao, limite = 20) {
  const parametros = new URLSearchParams();
  if (filtros.q?.trim()) parametros.set('q', filtros.q.trim());
  if (filtros.categoriaId) parametros.set('categoriaId', filtros.categoriaId);
  if (filtros.cidade?.trim()) parametros.set('cidade', filtros.cidade.trim());
  if (filtros.urgencia) parametros.set('urgencia', filtros.urgencia);
  parametros.set('limite', String(limite));
  return api<Solicitacao[]>(`/solicitacoes/buscar?${parametros}`);
}

export function cadastrarSolicitacao(dados: SolicitacaoRequisicao) {
  return api<Solicitacao>('/solicitacoes', { method: 'POST', body: dados });
}

export function buscarSolicitacao(id: string) {
  return api<Solicitacao>(`/solicitacoes/${encodeURIComponent(id)}`);
}

export function editarSolicitacao(id: string, dados: SolicitacaoRequisicao) {
  return api<Solicitacao>(`/solicitacoes/${encodeURIComponent(id)}`, { method: 'PUT', body: dados });
}

export function cancelarSolicitacao(id: string) {
  return api<Solicitacao>(`/solicitacoes/${encodeURIComponent(id)}/cancelar`, { method: 'POST' });
}

export function enviarFotoSolicitacao(id: string, arquivo: File) {
  const formulario = new FormData();
  formulario.append('arquivo', arquivo);
  return api<Foto>(`/solicitacoes/${encodeURIComponent(id)}/fotos`, { method: 'POST', body: formulario });
}

export function removerFotoSolicitacao(id: string, fotoId: string) {
  return api<void>(`/solicitacoes/${encodeURIComponent(id)}/fotos/${encodeURIComponent(fotoId)}`, { method: 'DELETE' });
}

export function excluirSolicitacao(id: string) {
  return api<Solicitacao>(`/solicitacoes/${id}/excluir`, { method: 'POST' });
}

export function reativarSolicitacao(id: string) {
  return api<Solicitacao>(`/solicitacoes/${id}/reativar`, { method: 'POST' });
}

export function listarSolicitacoesExcluidas() {
  return api<Solicitacao[]>('/solicitacoes/excluidas');
}
