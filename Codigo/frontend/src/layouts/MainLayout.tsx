import clsx from 'clsx';
import { Outlet } from 'react-router';

import AppHeader from '@/components/AppHeader/AppHeader';
import NavegacaoInferior from '@/components/AppHeader/NavegacaoInferior';
import Rodape from '@/components/Rodape';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import NaoLidasProvider from '@/features/bate-papo/NaoLidasProvider';
import TempoRealProvider from '@/features/bate-papo/TempoRealProvider';
import NotificacoesProvider from '@/features/notificacoes/NotificacoesProvider';

function MainLayout() {
    const logado = useAutenticacao().situacao === 'logado';

    const pagina = (
        <NotificacoesProvider>
            <a
                href='#conteudo'
                className='sr-only z-50 rounded-md bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2'
            >
                Pular para o conteúdo
            </a>
            <AppHeader />
            <main id='conteudo' className={clsx('container-pagina py-5', logado && 'max-lg:pb-24')}>
                <Outlet />
            </main>
            <Rodape logado={logado} className={clsx(logado && 'max-lg:hidden')} />
            {logado && <NavegacaoInferior />}
        </NotificacoesProvider>
    );

    return logado ? <TempoRealProvider><NaoLidasProvider>{pagina}</NaoLidasProvider></TempoRealProvider> : pagina;
}

export default MainLayout;
