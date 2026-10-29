import { useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { listarDoacoes } from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

type Estado = { doacoes: Doacao[]; carregando: boolean; erro: string | null };

/** Doações disponíveis vindas da API (GET /api/doacoes). */
export function useDoacoes(limite = 20): Estado {
  const [estado, setEstado] = useState<Estado>({ doacoes: [], carregando: true, erro: null });

  useEffect(() => {
    let ativo = true;
    listarDoacoes(limite)
      .then((doacoes) => ativo && setEstado({ doacoes, carregando: false, erro: null }))
      .catch((e: unknown) => {
        const erro = e instanceof ApiError ? e.message : 'Não foi possível carregar as doações.';
        if (ativo) setEstado({ doacoes: [], carregando: false, erro });
      });
    return () => {
      ativo = false;
    };
  }, [limite]);

  return estado;
}
