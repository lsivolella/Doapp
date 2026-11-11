import { useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { listarSugestoes } from '@/services/combinacoes';
import type { Combinacao } from '@/types/combinacao';

type Resultado = { chave: string; sugestoes: Combinacao[]; erro: string | null };

/** Sugestões vindas da API (GET /api/combinacoes); `remover` tira da lista a que acabou de ser respondida. */
export function useSugestoes(solicitacaoId?: string) {
  const chave = solicitacaoId ?? '';
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    let ativo = true;
    listarSugestoes(solicitacaoId)
      .then((sugestoes) => ativo && setResultado({ chave, sugestoes, erro: null }))
      .catch((e: unknown) => {
        const erro = e instanceof ApiError ? e.message : 'Não foi possível carregar as sugestões.';
        if (ativo) setResultado({ chave, sugestoes: [], erro });
      });
    return () => {
      ativo = false;
    };
  }, [chave, solicitacaoId]);

  const atual = resultado?.chave === chave ? resultado : null;

  return {
    sugestoes: atual?.sugestoes ?? [],
    carregando: !atual,
    erro: atual?.erro ?? null,
    remover: (id: string) => setResultado((anterior) => anterior && {
      ...anterior,
      sugestoes: anterior.sugestoes.filter((sugestao) => sugestao.id !== id),
    }),
  };
}
