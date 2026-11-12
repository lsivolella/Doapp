import type { LucideIcon } from 'lucide-react';

import { useNaoLidas } from '@/features/bate-papo/contextoNaoLidas';

function IconeNavegacao({ para, rotulo, icone: Icone, tamanho = 24 }: { para: string; rotulo: string; icone: LucideIcon; tamanho?: number }) {
    const { total } = useNaoLidas();
    const aviso = para === '/bate-papo' ? total : 0;

    return (
        <>
            <span className='relative'>
                <Icone size={tamanho} aria-hidden />
                {aviso > 0 && (
                    <span
                        aria-hidden
                        className='absolute -top-1.5 -right-2.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 font-mono text-[10px] leading-none font-medium text-accent-foreground ring-2 ring-surface'
                    >
                        {aviso > 9 ? '9+' : aviso}
                    </span>
                )}
            </span>
            {rotulo}
            {aviso > 0 && <span className='sr-only'>{aviso === 1 ? ' (1 mensagem não lida)' : ` (${aviso} mensagens não lidas)`}</span>}
        </>
    );
}

export default IconeNavegacao;
