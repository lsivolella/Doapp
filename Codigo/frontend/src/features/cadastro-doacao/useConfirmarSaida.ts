import { useEffect } from 'react';
import { useBlocker } from 'react-router';

const DENTRO_DO_CADASTRO = '/adicionar/item';

export function useConfirmarSaida({ haRascunho, naoSalvo }: { haRascunho: boolean; naoSalvo: boolean }) {
  const blocker = useBlocker(({ nextLocation }) => haRascunho && !nextLocation.pathname.startsWith(DENTRO_DO_CADASTRO));

  useEffect(() => {
    if (!naoSalvo) return;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [naoSalvo]);

  return blocker;
}
