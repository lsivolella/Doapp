import { createContext, useContext, useEffect, useEffectEvent } from 'react';

import type { EventoBatePapo } from '@/types/eventoBatePapo';

export type Ouvinte = (evento: EventoBatePapo) => void;

export type TempoReal = {
  conectado: boolean;
  ouvir: (ouvinte: Ouvinte) => () => void;
};

const DESLIGADO: TempoReal = { conectado: false, ouvir: () => () => {} };

export const TempoRealContext = createContext<TempoReal>(DESLIGADO);

export function useTempoReal() {
  return useContext(TempoRealContext);
}

export function useEventosBatePapo(aoReceber: Ouvinte) {
  const { ouvir } = useTempoReal();
  const tratar = useEffectEvent(aoReceber);
  useEffect(() => ouvir((evento) => tratar(evento)), [ouvir]);
}
