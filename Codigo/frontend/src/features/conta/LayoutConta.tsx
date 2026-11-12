import type { ReactNode } from 'react';

import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';

import MenuConta from './MenuConta';

function LayoutConta({ children }: { children: ReactNode }) {
    const logado = useAutenticacao().situacao === 'logado';

    if (!logado) return <>{children}</>;

    return (
        <div className='flex items-start gap-12 lg:pt-6'>
            <div className='sticky top-6 max-lg:hidden'>
                <MenuConta />
            </div>
            <div className='min-w-0 flex-1'>{children}</div>
        </div>
    );
}

export default LayoutConta;
