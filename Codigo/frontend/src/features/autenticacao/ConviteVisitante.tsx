import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';

function ConviteVisitante() {
    return (
        <section aria-label='Doe e receba' className='flex flex-col items-center gap-6 py-10 text-center md:py-20'>
            <p className='flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-eyebrow'>
                <span aria-hidden className='size-2 rounded-full bg-sage' />
                Doação perto de você · Belo Horizonte
            </p>
            <h1 className='max-w-4xl text-[2.75rem] leading-[1.02] font-light tracking-[-0.03em] font-display text-balance md:text-[5rem]'>
                Doe o que <strong className='font-extrabold'>sobra</strong>, receba o que <strong className='font-extrabold'>falta</strong>
            </h1>
            <p className='max-w-2xl text-body-l text-muted md:text-[1.25rem] md:leading-relaxed'>
                Conectamos quem quer doar com pessoas e instituições do seu bairro. Sem custo, sem burocracia e com segurança do primeiro oi até a entrega.
            </p>
            <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row'>
                <Link to='/criar-conta' className={buttonClasses('primary')}>Criar conta</Link>
                <Link to='/entrar' className={buttonClasses('outline')}>Entrar</Link>
            </div>
        </section>
    );
}

export default ConviteVisitante;
