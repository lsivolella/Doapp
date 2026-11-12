import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { listarMinhasDoacoes } from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

type Estado = { doacoes: Doacao[] | null; erro: string | null };

export function useMinhasDoacoes() {
  const [estado, setEstado] = useState<Estado>({ doacoes: null, erro: null });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    listarMinhasDoacoes()
      .then((doacoes) => ativo && setEstado({ doacoes, erro: null }))
      .catch((e: unknown) => {
        const erro = e instanceof ApiError ? e.message : 'Não foi possível carregar as suas doações.';
        if (ativo) setEstado({ doacoes: null, erro });
      });
    return () => {
      ativo = false;
    };
  }, [versao]);

  const recarregar = useCallback(() => setVersao((atual) => atual + 1), []);

  return { ...estado, carregando: estado.doacoes === null && estado.erro === null, recarregar };
}
