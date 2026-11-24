import { Client } from '@stomp/stompjs';

import { lerSessaoSalva } from '@/features/autenticacao/sessaoSalva';
import type { EventoBatePapo } from '@/types/eventoBatePapo';

const FILA = '/user/queue/bate-papo';

// Em produção a API fica em outro domínio (VITE_API_URL); sem ela, usa o próprio site, como no proxy do Vite.
export function enderecoTempoReal(
  local: Pick<Location, 'protocol' | 'host'> = window.location,
  urlDaApi: string = import.meta.env.VITE_API_URL ?? '',
) {
  if (urlDaApi) return `${urlDaApi.replace(/^http/, 'ws')}/api/ws`;
  return `${local.protocol === 'https:' ? 'wss' : 'ws'}://${local.host}/api/ws`;
}

function lerEvento(corpo: string): EventoBatePapo | null {
  try {
    return JSON.parse(corpo) as EventoBatePapo;
  } catch {
    return null;
  }
}

interface Opcoes {
  aoReceber: (evento: EventoBatePapo) => void;
  aoMudarConexao: (conectado: boolean) => void;
}

export function conectarBatePapo({ aoReceber, aoMudarConexao }: Opcoes) {
  const cliente = new Client({
    brokerURL: enderecoTempoReal(),
    reconnectDelay: 5_000,
    heartbeatIncoming: 20_000,
    heartbeatOutgoing: 20_000,
    beforeConnect: async (atual) => {
      const token = lerSessaoSalva()?.token;
      if (!token) {
        await atual.deactivate();
        return;
      }
      atual.connectHeaders = { Authorization: `Bearer ${token}` };
    },
    onConnect: () => {
      aoMudarConexao(true);
      cliente.subscribe(FILA, (quadro) => {
        const evento = lerEvento(quadro.body);
        if (evento) aoReceber(evento);
      });
    },
    onWebSocketClose: () => aoMudarConexao(false),
    onStompError: () => aoMudarConexao(false),
  });
  cliente.activate();
  return () => {
    aoMudarConexao(false);
    void cliente.deactivate();
  };
}
