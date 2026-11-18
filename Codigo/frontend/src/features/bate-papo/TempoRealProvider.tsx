import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { conectarBatePapo } from '@/services/tempoReal';

import { TempoRealContext, type Ouvinte } from './contextoTempoReal';

function TempoRealProvider({ children }: { children: ReactNode }) {
  const [conectado, setConectado] = useState(false);
  const ouvintes = useRef(new Set<Ouvinte>());

  useEffect(() => conectarBatePapo({
    aoReceber: (evento) => ouvintes.current.forEach((ouvinte) => ouvinte(evento)),
    aoMudarConexao: setConectado,
  }), []);

  const ouvir = useCallback((ouvinte: Ouvinte) => {
    ouvintes.current.add(ouvinte);
    return () => {
      ouvintes.current.delete(ouvinte);
    };
  }, []);

  const valor = useMemo(() => ({ conectado, ouvir }), [conectado, ouvir]);
  return <TempoRealContext.Provider value={valor}>{children}</TempoRealContext.Provider>;
}

export default TempoRealProvider;
