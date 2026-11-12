import { useCallback, useEffect, useState, type ReactNode } from 'react';

import { contarNaoLidas } from '@/services/conversas';

import { NaoLidasContext } from './contextoNaoLidas';
import { useConsultaPeriodica } from './useConsultaPeriodica';

const INTERVALO = 20_000;

function NaoLidasProvider({ children }: { children: ReactNode }) {
  const [total, setTotal] = useState(0);

  const atualizar = useCallback(() => {
    contarNaoLidas()
      .then((resposta) => setTotal(resposta.total))
      .catch(() => {});
  }, []);

  useEffect(atualizar, [atualizar]);
  useConsultaPeriodica(atualizar, INTERVALO);

  return <NaoLidasContext.Provider value={{ total, atualizar }}>{children}</NaoLidasContext.Provider>;
}

export default NaoLidasProvider;
