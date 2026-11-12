import { useContext } from 'react';

import { NotificacoesContext } from './contexto';

export function useNaoLidas() {
  return useContext(NotificacoesContext);
}
