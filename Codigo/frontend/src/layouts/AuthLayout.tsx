import { Star } from 'lucide-react';
import { Outlet } from 'react-router';

import Logo from '@/components/AppHeader/Logo';

function PainelMarca() {
    return (
        <aside className='relative flex flex-col justify-between overflow-hidden bg-foreground p-12 text-background max-lg:hidden xl:p-16'>
            <Logo tom='claro' />
            <div className='flex flex-col gap-10'>
                <p className='max-w-md font-display text-[3.25rem] leading-[1.04] font-light tracking-[-0.03em]'>
                    Doe o que sobra, <strong className='font-extrabold text-highlight'>receba o que falta.</strong>
                </p>
                <figure className='flex max-w-md flex-col gap-4 rounded-painel bg-surface p-6 text-foreground'>
                    <div className='flex gap-0.5 text-highlight' aria-label='5 de 5 estrelas'>
                        {[0, 1, 2, 3, 4].map((estrela) => <Star key={estrela} size={18} fill='currentColor' aria-hidden />)}
                    </div>
                    <blockquote className='text-body-l'>
                        “Doei o berço da minha filha em um dia. A moça buscou no sábado e me mandou foto do bebê dormindo nele.”
                    </blockquote>
                    <figcaption className='flex items-center gap-3'>
                        <span aria-hidden className='grid size-9 place-items-center rounded-full bg-highlight-soft text-card-title'>G</span>
                        <span className='text-eyebrow text-muted'>Gabriela · doadora em Lourdes</span>
                    </figcaption>
                </figure>
            </div>
        </aside>
    );
}

function AuthLayout() {
    return (
        <div className='grid min-h-dvh bg-background text-foreground lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]'>
            <PainelMarca />
            <div className='flex flex-col items-center px-4 pt-10 pb-16 md:pt-14 lg:justify-center lg:px-16'>
                <header className='mb-8 lg:hidden'>
                    <Logo />
                </header>
                <main className='flex w-full justify-center'>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AuthLayout;
