import type { ReservaResumo } from './reserva';

export type TipoItemConversa = 'DOACAO' | 'SOLICITACAO';

export type ItemConversa = {
  tipo: TipoItemConversa;
  id: string;
  titulo: string | null;
  fotoUrl: string | null;
  situacao: string | null;
};

export type Conversa = {
  id: string;
  item: ItemConversa;
  outraPessoa: string | null;
  souAutor: boolean;
  ultimaMensagem: { conteudo: string; enviadaEm: string; minha: boolean } | null;
  naoLidas: number;
  reserva: ReservaResumo | null;
  dataInicio: string;
  atualizadaEm: string;
};

export type Mensagem = {
  id: string;
  conteudo: string;
  enviadaEm: string;
  minha: boolean;
  lida: boolean;
};

export type InicioConversa = { doacaoId: string } | { solicitacaoId: string } | { reservaId: string };

export const TAMANHO_MAXIMO_MENSAGEM = 1000;
