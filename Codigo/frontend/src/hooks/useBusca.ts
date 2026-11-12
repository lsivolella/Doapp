import { useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { buscarDoacoes } from '@/services/doacoes';
import { buscarSolicitacoes } from '@/services/solicitacoes';
import type { Doacao } from '@/types/doacao';
import type { Solicitacao } from '@/types/solicitacao';

export type ResultadoBusca = {
  doacoes: Doacao[];
  solicitacoes: Solicitacao[];
  carregando: boolean;
  erro: string | null;
};

const VAZIO: ResultadoBusca = { doacoes: [], solicitacoes: [], carregando: false, erro: null };

/**
 * Busca doações e pedidos para o termo informado. Sem termo, não chama a API e
 * devolve o estado vazio. Segue o mesmo padrão dos hooks de listagem: o estado
 * só muda dentro das callbacks assíncronas.
 */
export function useBusca(termo: string): ResultadoBusca {
  const [estado, setEstado] = useState<ResultadoBusca>(
    termo ? { ...VAZIO, carregando: true } : VAZIO,
  );

  useEffect(() => {
    if (!termo) return;

    let ativo = true;
    Promise.all([buscarDoacoes({ q: termo }), buscarSolicitacoes({ q: termo })])
      .then(([doacoes, solicitacoes]) => {
        if (ativo) setEstado({ doacoes, solicitacoes, carregando: false, erro: null });
      })
      .catch((e: unknown) => {
        if (!ativo) return;
        const erro = e instanceof ApiError ? e.message : 'Não foi possível buscar agora. Tente de novo.';
        setEstado({ doacoes: [], solicitacoes: [], carregando: false, erro });
      });

    return () => {
      ativo = false;
    };
  }, [termo]);

  return estado;
}
