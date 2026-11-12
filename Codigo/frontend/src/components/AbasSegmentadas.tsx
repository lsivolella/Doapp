import clsx from 'clsx';
import { useId, type KeyboardEvent, type ReactNode } from 'react';

export type Aba<T extends string> = { id: T; rotulo: string; total?: number };

interface AbasSegmentadasProps<T extends string> {
    rotulo: string;
    abas: Aba<T>[];
    ativa: T;
    onTrocar: (aba: T) => void;
    children: ReactNode;
}

function AbasSegmentadas<T extends string>({ rotulo, abas, ativa, onTrocar, children }: AbasSegmentadasProps<T>) {
    const prefixo = useId();
    const idDaAba = (id: string) => `${prefixo}-aba-${id}`;
    const idPainel = `${prefixo}-painel`;

    function navegarPeloTeclado(evento: KeyboardEvent, indice: number) {
        const passo = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
        if (!passo) return;
        evento.preventDefault();
        const proxima = abas[(indice + passo + abas.length) % abas.length].id;
        onTrocar(proxima);
        document.getElementById(idDaAba(proxima))?.focus();
    }

    return (
        <>
            <div
                role='tablist'
                aria-label={rotulo}
                className='flex max-w-full gap-1 self-start overflow-x-auto rounded-full bg-surface-soft p-1'
            >
                {abas.map(({ id, rotulo: texto, total }, indice) => {
                    const selecionada = id === ativa;
                    return (
                        <button
                            key={id}
                            id={idDaAba(id)}
                            type='button'
                            role='tab'
                            aria-selected={selecionada}
                            aria-controls={idPainel}
                            tabIndex={selecionada ? 0 : -1}
                            onClick={() => onTrocar(id)}
                            onKeyDown={(evento) => navegarPeloTeclado(evento, indice)}
                            className={clsx(
                                'shrink-0 rounded-full px-4 py-2.5 text-label whitespace-nowrap transition-colors',
                                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                selecionada ? 'bg-surface text-foreground shadow-card' : 'text-muted hover:text-foreground',
                            )}
                        >
                            {total === undefined ? texto : `${texto} (${total})`}
                        </button>
                    );
                })}
            </div>
            <div id={idPainel} role='tabpanel' aria-labelledby={idDaAba(ativa)}>
                {children}
            </div>
        </>
    );
}

export default AbasSegmentadas;
