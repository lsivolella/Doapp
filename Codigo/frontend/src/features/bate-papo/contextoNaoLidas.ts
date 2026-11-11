import { createContext, useContext } from 'react';

export type NaoLidas = {
  /** Mensagens não lidas em todas as conversas. */
  total: number;
  /** Busca o total de novo, por exemplo depois de abrir uma conversa. */
  atualizar: () => void;
};

const SEM_CONTAGEM: NaoLidas = { total: 0, atualizar: () => {} };

export const NaoLidasContext = createContext<NaoLidas>(SEM_CONTAGEM);

/** Total de mensagens não lidas; fora do provider (visitante), sempre zero. */
export function useNaoLidas() {
  return useContext(NaoLidasContext);
}
