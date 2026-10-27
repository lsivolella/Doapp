import clsx from 'clsx';
import { Check } from 'lucide-react';

interface EtapasProps {
    nomes: string[];
    /** Índice da etapa atual, começando em 0. */
    atual: number;
}

/** No celular, "Etapa 2 de 3" com barra de progresso; no desktop, as etapas lado a lado. */
function Etapas({ nomes, atual }: EtapasProps) {
    return (
        <>
            <div className="flex flex-col gap-2 md:hidden">
                <p className="flex justify-between gap-3 text-label">
                    <span className="font-semibold">
                        Etapa {atual + 1} de {nomes.length}
                    </span>
                    <span className="text-muted">{nomes[atual]}</span>
                </p>
                <div
                    role="progressbar"
                    aria-label="Progresso do pedido"
                    aria-valuemin={1}
                    aria-valuemax={nomes.length}
                    aria-valuenow={atual + 1}
                    className="h-1.5 overflow-hidden rounded-full bg-border/15"
                >
                    <div
                        className="h-full rounded-full bg-foreground transition-[width]"
                        style={{ width: `${((atual + 1) / nomes.length) * 100}%` }}
                    />
                </div>
            </div>

            <ol aria-label="Etapas" className="hidden items-center gap-3 md:flex">
                {nomes.map((nome, indice) => {
                    const feita = indice < atual;
                    const corrente = indice === atual;
                    return (
                        <li
                            key={nome}
                            aria-current={corrente ? 'step' : undefined}
                            className={clsx('flex items-center gap-3', indice > 0 && 'flex-1')}
                        >
                            {indice > 0 && (
                                <span
                                    aria-hidden
                                    className={clsx('h-0.5 flex-1', feita || corrente ? 'bg-foreground' : 'bg-border/20')}
                                />
                            )}
                            <span
                                className={clsx(
                                    'flex size-8 shrink-0 items-center justify-center rounded-full text-label',
                                    feita || corrente
                                        ? 'bg-foreground text-surface'
                                        : 'border-2 border-border/30 text-muted',
                                )}
                            >
                                {feita ? <Check className="size-4" strokeWidth={3} aria-hidden /> : indice + 1}
                            </span>
                            <span className={clsx('text-label whitespace-nowrap', corrente ? 'font-bold' : !feita && 'text-muted')}>
                                {nome}
                                {feita && <span className="sr-only"> (concluída)</span>}
                            </span>
                        </li>
                    );
                })}
            </ol>
        </>
    );
}

export default Etapas;
