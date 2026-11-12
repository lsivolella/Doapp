import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';

import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import { contarNaoLidas } from '@/services/notificacoes';

import { NotificacoesContext } from './contexto';

const INTERVALO_MS = 60_000;

/** Mantém o total de notificações não lidas de quem entrou; atualiza ao trocar de página e a cada minuto. */
function NotificacoesProvider({ children }: { children: ReactNode }) {
    const logado = useAutenticacao().situacao === 'logado';
    const { pathname } = useLocation();
    const [naoLidas, setNaoLidas] = useState(0);
    const [versao, setVersao] = useState(0);

    const recarregar = useCallback(() => setVersao((v) => v + 1), []);

    useEffect(() => {
        if (!logado) return;
        let ativo = true;
        const buscar = () => contarNaoLidas()
            .then(({ total }) => ativo && setNaoLidas(total))
            .catch(() => {});
        buscar();
        const timer = setInterval(buscar, INTERVALO_MS);
        return () => {
            ativo = false;
            clearInterval(timer);
        };
    }, [logado, pathname, versao]);

    const valor = useMemo(() => ({ naoLidas: logado ? naoLidas : 0, recarregar }), [logado, naoLidas, recarregar]);

    return <NotificacoesContext.Provider value={valor}>{children}</NotificacoesContext.Provider>;
}

export default NotificacoesProvider;
