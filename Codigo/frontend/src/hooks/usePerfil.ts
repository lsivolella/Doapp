import { useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { buscarPerfil } from '@/services/perfil';
import type { Perfil } from '@/types/perfil';

type Estado = { perfil: Perfil | null; carregando: boolean; erro: string | null };

export function usePerfil(): Estado {
  const [estado, setEstado] = useState<Estado>({ perfil: null, carregando: true, erro: null });

  useEffect(() => {
    let ativo = true;
    buscarPerfil()
      .then((perfil) => ativo && setEstado({ perfil, carregando: false, erro: null }))
      .catch((e: unknown) => {
        const erro = e instanceof ApiError ? e.message : 'Não foi possível carregar o seu perfil.';
        if (ativo) setEstado({ perfil: null, carregando: false, erro });
      });
    return () => {
      ativo = false;
    };
  }, []);

  return estado;
}
