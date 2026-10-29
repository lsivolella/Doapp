import { useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { listarSolicitacoes } from '@/services/solicitacoes';
import type { Solicitacao } from '@/types/solicitacao';

type Estado = { solicitacoes: Solicitacao[]; carregando: boolean; erro: string | null };

/** Pedidos abertos, urgentes primeiro, vindos da API (GET /api/solicitacoes). */
export function useSolicitacoes(limite = 20): Estado {
  const [estado, setEstado] = useState<Estado>({ solicitacoes: [], carregando: true, erro: null });

  useEffect(() => {
    let ativo = true;
    listarSolicitacoes(limite)
      .then((solicitacoes) => ativo && setEstado({ solicitacoes, carregando: false, erro: null }))
      .catch((e: unknown) => {
        const erro = e instanceof ApiError ? e.message : 'Não foi possível carregar os pedidos.';
        if (ativo) setEstado({ solicitacoes: [], carregando: false, erro });
      });
    return () => {
      ativo = false;
    };
  }, [limite]);

  return estado;
}
