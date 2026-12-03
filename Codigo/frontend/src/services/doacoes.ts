import type { Doacao, Foto, RascunhoDoacao } from '@/types/doacao';

import { api } from './api';

export function listarDoacoes(limite = 20) {
  return api<Doacao[]>(`/doacoes?limite=${limite}`);
}

export type FiltrosBuscaDoacao = {
  q?: string;
  categoriaId?: string;
  cidade?: string;
};

export function buscarDoacoes(filtros: FiltrosBuscaDoacao, limite = 20) {
  const parametros = new URLSearchParams();
  if (filtros.q?.trim()) parametros.set('q', filtros.q.trim());
  if (filtros.categoriaId) parametros.set('categoriaId', filtros.categoriaId);
  if (filtros.cidade?.trim()) parametros.set('cidade', filtros.cidade.trim());
  parametros.set('limite', String(limite));
  return api<Doacao[]>(`/doacoes/buscar?${parametros}`);
}

export function buscarRascunho() {
  return api<Doacao | undefined>('/doacoes/rascunho');
}

export function criarRascunho(dados: RascunhoDoacao) {
  return api<Doacao>('/doacoes', { method: 'POST', body: dados });
}

export function atualizarRascunho(id: string, dados: RascunhoDoacao) {
  return api<Doacao>(`/doacoes/${id}`, { method: 'PUT', body: dados });
}

export function descartarRascunho(id: string) {
  return api<void>(`/doacoes/${id}`, { method: 'DELETE' });
}

export function enviarFoto(id: string, arquivo: File) {
  const formulario = new FormData();
  formulario.append('arquivo', arquivo);
  return api<Foto>(`/doacoes/${id}/fotos`, { method: 'POST', body: formulario });
}

export function removerFoto(id: string, fotoId: string) {
  return api<void>(`/doacoes/${id}/fotos/${fotoId}`, { method: 'DELETE' });
}

export function publicarDoacao(id: string) {
  return api<Doacao>(`/doacoes/${id}/publicar`, { method: 'POST' });
}

export function listarMinhasDoacoes() {
  return api<Doacao[]>('/doacoes/minhas');
}

export function editarDoacao(id: string, dados: RascunhoDoacao) {
  return api<Doacao>(`/doacoes/${id}`, { method: 'PUT', body: dados });
}

export function cancelarDoacao(id: string) {
  return api<Doacao>(`/doacoes/${id}/cancelar`, { method: 'POST' });
}

export function buscarDoacao(id: string) {
  return api<Doacao>(`/doacoes/${id}`);
}

export function excluirDoacao(id: string) {
  return api<Doacao>(`/doacoes/${id}/excluir`, { method: 'POST' });
}

export function reativarDoacao(id: string) {
  return api<Doacao>(`/doacoes/${id}/reativar`, { method: 'POST' });
}

export function listarDoacoesExcluidas() {
  return api<Doacao[]>('/doacoes/excluidas');
}
