import type { ReactNode, Ref } from 'react';

import RotuloNumerado from '@/components/RotuloNumerado';

interface CartaoAutenticacaoProps {
    titulo: string;
    rotulo?: string;
    descricao?: ReactNode;
    tituloRef?: Ref<HTMLHeadingElement>;
    children: ReactNode;
}

function CartaoAutenticacao({ titulo, rotulo = 'Doapp', descricao, tituloRef, children }: CartaoAutenticacaoProps) {
    return (
        <section aria-labelledby='titulo-autenticacao' className='flex w-full max-w-115 flex-col gap-7'>
            <div className='flex flex-col gap-3'>
                <RotuloNumerado>{rotulo}</RotuloNumerado>
                <h1 id='titulo-autenticacao' ref={tituloRef} tabIndex={-1} className='text-title-1 font-semibold outline-none md:text-[2.75rem]'>
                    {titulo}
                </h1>
                {descricao && <p className='text-body-l text-muted'>{descricao}</p>}
            </div>
            {children}
        </section>
    );
}

export default CartaoAutenticacao;
