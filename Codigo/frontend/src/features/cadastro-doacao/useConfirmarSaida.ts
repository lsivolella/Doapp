import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';

type Opcoes = { haRascunho: boolean; naoSalvo: boolean; dentro?: string };

export function useConfirmarSaida({ haRascunho, naoSalvo, dentro = '/adicionar/item' }: Opcoes) {
  const liberado = useRef(false);
  const blocker = useBlocker(({ nextLocation }) =>
    !liberado.current && haRascunho && !nextLocation.pathname.startsWith(dentro));

  useEffect(() => {
    if (!naoSalvo) return;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [naoSalvo]);

  function liberar() {
    liberado.current = true;
  }

  return { blocker, liberar };
}
