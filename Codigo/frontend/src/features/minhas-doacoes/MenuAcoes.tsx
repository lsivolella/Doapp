import clsx from 'clsx';
import { Menu } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

export type AcaoMenu =
    | { rotulo: string; para: string; perigo?: false }
    | { rotulo: string; aoEscolher: () => void; perigo?: boolean };

interface MenuAcoesProps {
    rotulo: string;
    acoes: AcaoMenu[];
}

const ITEM = 'flex w-full items-center rounded-xl px-3.5 py-2.5 text-left text-label transition-colors focus-visible:outline-2 focus-visible:outline-accent';

function MenuAcoes({ rotulo, acoes }: MenuAcoesProps) {
    const [aberto, setAberto] = useState(false);
    const raiz = useRef<HTMLDivElement>(null);
    const botao = useRef<HTMLButtonElement>(null);
    const id = useId();

    useEffect(() => {
        if (!aberto) return;
        function fecharFora(evento: PointerEvent) {
            if (!raiz.current?.contains(evento.target as Node)) setAberto(false);
        }
        function fecharComEsc(evento: KeyboardEvent) {
            if (evento.key !== 'Escape') return;
            setAberto(false);
            botao.current?.focus();
        }
        document.addEventListener('pointerdown', fecharFora);
        document.addEventListener('keydown', fecharComEsc);
        raiz.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
        return () => {
            document.removeEventListener('pointerdown', fecharFora);
            document.removeEventListener('keydown', fecharComEsc);
        };
    }, [aberto]);

    return (
        <div ref={raiz} className='relative'>
            <button
                ref={botao}
                type='button'
                aria-label={rotulo}
                aria-haspopup='menu'
                aria-expanded={aberto}
                aria-controls={aberto ? id : undefined}
                onClick={() => setAberto((atual) => !atual)}
                className='grid size-11 place-items-center rounded-full bg-surface-soft transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
            >
                <Menu size={20} aria-hidden />
            </button>
            {aberto && (
                <ul
                    id={id}
                    role='menu'
                    aria-label={rotulo}
                    className='absolute top-full right-0 z-20 mt-2 flex w-52 flex-col gap-0.5 rounded-2xl bg-surface p-1.5 shadow-card ring-1 ring-line'
                >
                    {acoes.map((acao) => (
                        <li key={acao.rotulo} role='none'>
                            {'para' in acao ? (
                                <Link role='menuitem' to={acao.para} className={clsx(ITEM, 'hover:bg-surface-soft')}>
                                    {acao.rotulo}
                                </Link>
                            ) : (
                                <button
                                    type='button'
                                    role='menuitem'
                                    onClick={() => {
                                        setAberto(false);
                                        acao.aoEscolher();
                                    }}
                                    className={clsx(ITEM, acao.perigo ? 'text-danger hover:bg-danger-soft' : 'hover:bg-surface-soft')}
                                >
                                    {acao.rotulo}
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default MenuAcoes;
