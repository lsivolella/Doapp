import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import RotuloNumerado from './RotuloNumerado';

type Tom = 'sage' | 'accent' | 'highlight' | 'navy';

const TONS: Record<Tom, string> = {
    sage: 'bg-sage-soft text-sage',
    accent: 'bg-accent-soft text-accent',
    highlight: 'bg-highlight-soft text-highlight',
    navy: 'bg-navy-soft text-navy',
};

interface EstadoVazioProps {
    icone: LucideIcon;
    iconeApoio: LucideIcon;
    tom?: Tom;
    tomApoio?: Tom;
    rotulo?: string;
    titulo: ReactNode;
    texto?: ReactNode;
    children?: ReactNode;
    role?: 'alert' | 'status';
    nivelTitulo?: 1 | 2;
}

function EstadoVazio({
    icone: Icone, iconeApoio: IconeApoio, tom = 'sage', tomApoio = 'accent', rotulo, titulo, texto, children, role, nivelTitulo = 1,
}: EstadoVazioProps) {
    const Titulo = nivelTitulo === 1 ? 'h1' : 'h2';

    return (
        <section role={role} className='mx-auto flex max-w-2xl flex-col items-center gap-5 py-14 text-center md:py-20'>
            <span aria-hidden className='relative mb-2 block h-32 w-40'>
                <span className={clsx('absolute top-0 left-0 grid size-28 place-items-center rounded-[2rem]', TONS[tom])}>
                    <Icone size={44} />
                </span>
                <span className={clsx('absolute right-0 bottom-0 grid size-18 place-items-center rounded-3xl', TONS[tomApoio])}>
                    <IconeApoio size={28} />
                </span>
            </span>
            {rotulo && <RotuloNumerado>{rotulo}</RotuloNumerado>}
            <Titulo className='text-title-1 font-semibold text-balance md:text-[2.75rem]'>{titulo}</Titulo>
            {texto && <p className='max-w-lg text-body-l text-muted'>{texto}</p>}
            {children && <div className='mt-2 flex flex-col gap-3 sm:flex-row'>{children}</div>}
        </section>
    );
}

export default EstadoVazio;
