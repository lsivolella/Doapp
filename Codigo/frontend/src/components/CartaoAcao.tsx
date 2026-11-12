import clsx from 'clsx';
import { ArrowRight, Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import BlocoIcone from './BlocoIcone';

interface CartaoAcaoProps {
    icone: ReactNode;
    titulo: string;
    descricao: string;
    pontos?: string[];
    acao: string;
    destino: string;
    escuro?: boolean;
}

function CartaoAcao({ icone, titulo, descricao, pontos = [], acao, destino, escuro = false }: CartaoAcaoProps) {
    return (
        <article
            className={clsx(
                'group relative flex flex-col gap-5 rounded-[2rem] p-7 transition-colors md:p-10',
                escuro ? 'bg-foreground text-background hover:bg-foreground/95' : 'bg-surface shadow-card hover:bg-surface/80',
            )}
        >
            <div className='flex items-start justify-between gap-4'>
                <BlocoIcone tom={escuro ? 'destaque' : 'sage'} tamanho='lg'>{icone}</BlocoIcone>
                <Link
                    to={destino}
                    aria-label={acao}
                    className={clsx(
                        'grid size-11 shrink-0 place-items-center rounded-full transition-colors',
                        'after:absolute after:inset-0 after:z-10 after:rounded-[2rem]',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                        escuro ? 'bg-accent text-accent-foreground group-hover:bg-accent/90' : 'bg-surface-soft text-foreground group-hover:bg-line',
                    )}
                >
                    <ArrowRight size={20} className='transition-transform group-hover:translate-x-0.5' aria-hidden />
                </Link>
            </div>
            <div className='flex flex-1 flex-col gap-3'>
                <h2 className='font-display text-title-1 font-light md:text-[2.5rem]'>{titulo}</h2>
                <p className={clsx('text-body-l', escuro ? 'text-faint' : 'text-muted')}>{descricao}</p>
                {pontos.length > 0 && (
                    <ul className='mt-1 flex flex-col gap-2'>
                        {pontos.map((ponto) => (
                            <li key={ponto} className='flex items-center gap-2.5 text-body-l'>
                                <Check size={18} className={escuro ? 'text-highlight' : 'text-sage'} aria-hidden />
                                {ponto}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </article>
    );
}

export default CartaoAcao;
