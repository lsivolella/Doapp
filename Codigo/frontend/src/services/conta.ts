import type { Usuario } from '@/types/autenticacao';

import { api } from './api';

export type ContaAtualizacao = {
  nome: string;
  telefone: string;
  bairro: string;
  cidade: string;
  uf: string;
  tipoInstituicao?: 'DOADORA' | 'RECEPTORA' | 'AMBAS';
  responsavel?: string;
  cnpj?: string;
};

export function atualizar(dados: ContaAtualizacao) {
  return api<Usuario>('/usuarios/eu', { method: 'PUT', body: dados });
}

export function alterarSenha(senhaAtual: string, novaSenha: string) {
  return api<void>('/usuarios/eu/senha', { method: 'PUT', body: { senhaAtual, novaSenha } });
}

export function excluir() {
  return api<void>('/usuarios/eu', { method: 'DELETE', body: { confirmacao: 'EXCLUIR' } });
}
