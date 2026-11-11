import type { ReservaResumo } from './reserva';

export type TipoItemConversa = 'DOACAO' | 'SOLICITACAO';

/** O item sobre o qual as duas pessoas conversam. `titulo` vem nulo se o item foi apagado. */
export type ItemConversa = {
  tipo: TipoItemConversa;
  id: string;
  titulo: string | null;
  fotoUrl: string | null;
  situacao: string | null;
};

/** Conversa como a API devolve (ConversaResposta). Da outra pessoa só vem o nome público. */
export type Conversa = {
  id: string;
  item: ItemConversa;
  outraPessoa: string | null;
  /** Se quem vê é o dono do item (o doador da doação ou quem fez o pedido). */
  souAutor: boolean;
  ultimaMensagem: { conteudo: string; enviadaEm: string; minha: boolean } | null;
  naoLidas: number;
  /** O pedido de reserva da doação feito pelo interessado, se existir. */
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

/** Como começar uma conversa: pela doação, pelo pedido (solicitação) ou pelo pedido de reserva. */
export type InicioConversa = { doacaoId: string } | { solicitacaoId: string } | { reservaId: string };

/** Limite de caracteres de uma mensagem (o mesmo do back-end). */
export const TAMANHO_MAXIMO_MENSAGEM = 1000;
