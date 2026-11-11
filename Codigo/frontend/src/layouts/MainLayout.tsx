import clsx from 'clsx';
import { Outlet } from 'react-router';

import AppHeader from '@/components/AppHeader/AppHeader';
import NavegacaoInferior from '@/components/AppHeader/NavegacaoInferior';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import NaoLidasProvider from '@/features/bate-papo/NaoLidasProvider';

function MainLayout() {
    const logado = useAutenticacao().situacao === 'logado';

    const pagina = (
        <>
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
            {logado && <NavegacaoInferior />}
        </>
    );

    // Só quem está logado tem conversas; o provider consulta as não lidas de tempos em tempos.
    return logado ? <NaoLidasProvider>{pagina}</NaoLidasProvider> : pagina;
}

export default MainLayout;
