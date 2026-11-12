import { createContext, useContext } from 'react';

export type NaoLidas = {
  total: number;
  atualizar: () => void;
};

const SEM_CONTAGEM: NaoLidas = { total: 0, atualizar: () => {} };

export const NaoLidasContext = createContext<NaoLidas>(SEM_CONTAGEM);

export function useNaoLidas() {
  return useContext(NaoLidasContext);
}
