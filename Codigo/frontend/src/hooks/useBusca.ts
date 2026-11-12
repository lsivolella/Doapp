import { useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { buscarDoacoes } from '@/services/doacoes';
import { buscarSolicitacoes } from '@/services/solicitacoes';
import type { Doacao } from '@/types/doacao';
import type { Solicitacao, Urgencia } from '@/types/solicitacao';

export type FiltrosBusca = {
  termo: string;
  categoriaId: string;
  cidade: string;
  urgencia: Urgencia | null;
};

export type ResultadoBusca = {
  doacoes: Doacao[];
  solicitacoes: Solicitacao[];
  carregando: boolean;
  erro: string | null;
};

const VAZIO: ResultadoBusca = { doacoes: [], solicitacoes: [], carregando: false, erro: null };

function temBusca(filtros: FiltrosBusca) {
  return Boolean(filtros.termo || filtros.categoriaId || filtros.cidade || filtros.urgencia);
}

/**
 * Busca doações e pedidos para os filtros informados. A urgência só vale para
 * pedidos. Sem nenhum filtro, não chama a API. Segue o padrão dos hooks de
 * listagem: o estado só muda dentro das callbacks assíncronas.
 */
export function useBusca(filtros: FiltrosBusca): ResultadoBusca {
  const [estado, setEstado] = useState<ResultadoBusca>(
    temBusca(filtros) ? { ...VAZIO, carregando: true } : VAZIO,
  );

  const { termo, categoriaId, cidade, urgencia } = filtros;

  useEffect(() => {
    if (!temBusca({ termo, categoriaId, cidade, urgencia })) return;

    let ativo = true;
    const comuns = { q: termo, categoriaId, cidade };
    Promise.all([
      buscarDoacoes(comuns),
      buscarSolicitacoes({ ...comuns, urgencia: urgencia ?? undefined }),
    ])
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
  }, [termo, categoriaId, cidade, urgencia]);

  return estado;
}
