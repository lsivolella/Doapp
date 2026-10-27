import { api } from './api';
import type { Categoria } from './categorias';

export type Urgencia = 'BAIXA' | 'MEDIA' | 'ALTA';

export type SituacaoSolicitacao = 'ABERTA' | 'ATENDIDA' | 'CANCELADA';

/** Só bairro e cidade: o endereço exato nunca é pedido nem mostrado. */
export type Localizacao = { bairro: string; cidade: string };

/**
 * Pedido devolvido pela API. Não traz quem pediu nem dados de contato;
 * `souDono` diz se o usuário logado é o autor, para mostrar editar e cancelar.
 */
export type Solicitacao = {
  id: string;
  titulo: string;
  descricao: string | null;
  categoria: Categoria | null;
  urgencia: Urgencia;
  localizacao: Localizacao | null;
  situacao: SituacaoSolicitacao;
  dataCadastro: string;
  atualizadaEm: string;
  souDono: boolean;
};

/** Dados enviados ao cadastrar ou editar. Obrigatórios: título, categoria e urgência. */
export type SolicitacaoRequisicao = {
  titulo: string;
  descricao: string | null;
  categoriaId: string | null;
  urgencia: Urgencia | null;
  localizacao: Localizacao | null;
};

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
