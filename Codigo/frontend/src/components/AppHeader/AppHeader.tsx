import clsx from 'clsx';
import { Bell, HandHelping, Leaf, MapPin, ShieldCheck } from 'lucide-react';
import { Link, NavLink } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';

import IconeNavegacao from './IconeNavegacao';
import Logo from './Logo';
import { NAVEGACAO } from './navegacao';
import SearchBar from './SearchBar';

const foco = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function Atalho({ para, rotulo, children }: { para: string; rotulo: string; children: React.ReactNode }) {
    return (
        <NavLink
            to={para}
            aria-label={rotulo}
            title={rotulo}
            className={({ isActive }) => clsx(
                'grid size-11 place-items-center rounded-full bg-background transition-colors hover:bg-surface-soft',
                foco,
                isActive && 'text-accent',
            )}
        >
            {children}
        </NavLink>
    );
}

function BarraSuperior() {
    return (
        <div className='bg-foreground text-background max-lg:hidden'>
            <div className='container-pagina flex h-9 items-center justify-between text-eyebrow'>
                <p className='flex items-center gap-2'>
                    <Leaf size={14} className='text-highlight' aria-hidden />
                    Alinhado ao ODS 11 · Cidades sustentáveis
                </p>
                <ul className='flex items-center gap-6'>
                    <li>
                        <Link to='/dicas-de-seguranca' className={clsx('flex items-center gap-1.5 rounded-sm hover:text-highlight', foco)}>
                            <ShieldCheck size={14} className='text-highlight' aria-hidden />
                            Dicas de segurança
                        </Link>
                    </li>
                    <li>
                        <Link to='/criar-conta' className={clsx('flex items-center gap-1.5 rounded-sm hover:text-highlight', foco)}>
                            <HandHelping size={14} className='text-highlight' aria-hidden />
                            Para instituições
                        </Link>
                    </li>
                </ul>
            </div>
        </div>
    );
}

function AppHeader() {
    const { situacao } = useAutenticacao();
    const logado = situacao === 'logado';

    return (
        <header className='relative z-30'>
            {!logado && <BarraSuperior />}
            <div className='border-b border-line bg-surface'>
                <div className='container-pagina flex h-18 items-center gap-4 md:h-20 md:gap-6'>
                    <Logo />
                    <SearchBar className='flex-1 lg:max-w-md' />
                    {logado ? (
                        <>
                            <nav aria-label='Principal' className='ml-auto max-lg:hidden'>
                                <ul className='flex items-center gap-1'>
                                    {NAVEGACAO.map(({ rotulo, para, icone }) => (
                                        <li key={para}>
                                            <NavLink
                                                to={para}
                                                end={para === '/'}
                                                className={({ isActive }) => para === '/adicionar'
                                                    ? buttonClasses('primary', 'mx-2 min-h-11 px-5')
                                                    : clsx(
                                                        'flex items-center gap-2 rounded-full px-3.5 py-2.5 text-label transition-colors',
                                                        foco,
                                                        isActive ? 'bg-accent-soft text-foreground' : 'text-muted hover:bg-background hover:text-foreground',
                                                    )}
                                            >
                                                <IconeNavegacao para={para} rotulo={rotulo} icone={icone} tamanho={20} />
                                            </NavLink>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                            <div className='flex items-center gap-2 max-lg:hidden'>
                                <Atalho para='/localizacao' rotulo='Sua localização'><MapPin size={20} aria-hidden /></Atalho>
                                <Atalho para='/notificacoes' rotulo='Notificações'><Bell size={20} aria-hidden /></Atalho>
                            </div>
                        </>
                    ) : (
                        <div className='ml-auto flex items-center gap-2 max-lg:hidden'>
                            <Link to='/entrar' className={clsx('rounded-full px-4 py-2.5 text-label hover:bg-background', foco)}>Entrar</Link>
                            <Link to='/criar-conta' className={buttonClasses('dark', 'min-h-11 px-5')}>Criar conta grátis</Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default AppHeader;
