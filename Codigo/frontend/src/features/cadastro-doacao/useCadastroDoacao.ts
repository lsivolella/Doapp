import { useContext } from 'react';

import { CadastroDoacaoContext } from './contexto';

export function useCadastroDoacao() {
  const contexto = useContext(CadastroDoacaoContext);
  if (!contexto) {
    throw new Error('useCadastroDoacao precisa estar dentro de CadastroDoacaoProvider.');
  }
  return contexto;
}
