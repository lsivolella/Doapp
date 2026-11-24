import clsx from 'clsx';
import { Bell, Gift, HandHelping, LogOut, Settings, ShieldCheck, UserRound, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import { useNaoLidas } from '@/features/notificacoes/useNaoLidas';

type Item = { rotulo: string; para: string; icone: LucideIcon; ativo: (caminho: string, aba: string | null) => boolean };

const ITENS: Item[] = [
    { rotulo: 'Meu perfil', para: '/voce', icone: UserRound, ativo: (c, aba) => c === '/voce' && aba !== 'doando' && aba !== 'pedindo' },
    { rotulo: 'Minhas doações', para: '/minhas-doacoes', icone: Gift, ativo: (c) => c === '/minhas-doacoes' },
    { rotulo: 'Pedidos e interesses', para: '/voce?aba=pedindo', icone: HandHelping, ativo: (c, aba) => c === '/voce' && aba === 'pedindo' },
    { rotulo: 'Notificações', para: '/notificacoes', icone: Bell, ativo: (c) => c === '/notificacoes' },
    { rotulo: 'Dados da conta', para: '/conta', icone: Settings, ativo: (c) => c === '/conta' },
    { rotulo: 'Dicas de segurança', para: '/dicas-de-seguranca', icone: ShieldCheck, ativo: (c) => c === '/dicas-de-seguranca' },
];

const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function MenuConta() {
    const { usuario, sair } = useAutenticacao();
    const { naoLidas } = useNaoLidas();
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const [saindo, setSaindo] = useState(false);
    const aba = new URLSearchParams(search).get('aba');
    const nome = usuario?.nome ?? 'Você';

    async function encerrarSessao() {
        setSaindo(true);
        await sair();
        navigate('/', { replace: true });
    }

    return (
        <nav aria-label='Sua conta' className='flex w-65 shrink-0 flex-col gap-1'>
            <div className='flex items-center gap-3 pb-5'>
                <span aria-hidden className='grid size-12 shrink-0 place-items-center rounded-full bg-highlight-soft font-display text-[18px] font-bold'>
                    {nome.trim().charAt(0).toLocaleUpperCase('pt-BR')}
                </span>
                <p className='min-w-0 truncate text-card-title'>{nome}</p>
            </div>

            <ul className='flex flex-col gap-1'>
                {ITENS.map(({ rotulo, para, icone: Icone, ativo }) => {
                    const atual = ativo(pathname, aba);
                    const contador = para === '/notificacoes' ? naoLidas : 0;
                    return (
                        <li key={para}>
                            <Link
                                to={para}
                                aria-current={atual ? 'page' : undefined}
                                className={clsx(
                                    'flex items-center gap-3 rounded-[14px] px-3.5 py-3 text-label transition-colors',
                                    FOCO,
                                    atual ? 'bg-surface font-semibold text-foreground' : 'text-muted hover:bg-surface/60 hover:text-foreground',
                                )}
                            >
                                <Icone size={20} aria-hidden className='shrink-0' />
                                <span className='flex-1'>{rotulo}</span>
                                {contador > 0 && (
                                    <span className='grid size-5.5 shrink-0 place-items-center rounded-full bg-accent text-caption text-accent-foreground'>
                                        {contador > 9 ? '9+' : contador}
                                        <span className='sr-only'> não lidas</span>
                                    </span>
                                )}
                            </Link>
                        </li>
                    );
                })}
            </ul>

            <button
                type='button'
                onClick={encerrarSessao}
                disabled={saindo}
                className={clsx('mt-4 flex items-center gap-3 rounded-[14px] px-3.5 py-3 text-label text-danger hover:bg-danger-soft disabled:opacity-60', FOCO)}
            >
                <LogOut size={20} aria-hidden />
                {saindo ? 'Saindo…' : 'Sair'}
            </button>
        </nav>
    );
}

export default MenuConta;
