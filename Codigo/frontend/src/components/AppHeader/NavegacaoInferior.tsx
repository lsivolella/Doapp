import clsx from 'clsx';
import { NavLink } from 'react-router';

import IconeNavegacao from './IconeNavegacao';
import { NAVEGACAO } from './navegacao';

function NavegacaoInferior() {
    return (
        <nav
            aria-label='Principal'
            className='fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden'
        >
            <ul className='flex items-end'>
                {NAVEGACAO.map(({ rotulo, para, icone }) => {
                    const destaque = para === '/adicionar';
                    return (
                        <li key={para} className='flex-1'>
                            <NavLink
                                to={para}
                                end={para === '/'}
                                className={({ isActive }) => clsx(
                                    'group flex flex-col items-center gap-1 pt-2 pb-2.5 text-caption-medium',
                                    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                                    isActive ? 'font-semibold text-accent' : 'text-muted hover:text-foreground',
                                    destaque && 'text-foreground',
                                )}
                            >
                                {destaque ? (
                                    <>
                                        <span
                                            aria-hidden
                                            className='-mt-6 grid size-14 place-items-center rounded-full bg-accent text-accent-foreground shadow-card ring-4 ring-surface transition group-hover:brightness-95'
                                        >
                                            <svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.25' strokeLinecap='round'>
                                                <path d='M5 12h14' />
                                                <path d='M12 5v14' />
                                            </svg>
                                        </span>
                                        {rotulo}
                                    </>
                                ) : (
                                    <IconeNavegacao para={para} rotulo={rotulo} icone={icone} />
                                )}
                            </NavLink>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

export default NavegacaoInferior;
