import clsx from 'clsx';
import { Check } from 'lucide-react';

import type { ConfirmacaoEntrega, SituacaoReserva } from '@/types/reserva';

const PASSOS = ['Interesse registrado', 'Doador confirmou', 'Item recebido'] as const;

const ETAPA: Partial<Record<SituacaoReserva, number>> = { PENDENTE: 1, CONFIRMADA: 2, ENTREGUE: 3 };

function LinhaDoTempo({ situacao, confirmacao }: { situacao: SituacaoReserva; confirmacao?: ConfirmacaoEntrega | null }) {
    const etapa = ETAPA[situacao];
    if (!etapa) return null;

    return (
        <ol aria-label='Andamento da reserva' className='flex items-start'>
            {PASSOS.map((passo, indice) => {
                const numero = indice + 1;
                const feito = numero < etapa || (numero === etapa && situacao === 'ENTREGUE');
                const atual = numero === etapa && !feito;
                return (
                    <li key={passo} aria-current={atual ? 'step' : undefined} className='flex flex-1 flex-col gap-2'>
                        <div className='flex items-center'>
                            <span
                                aria-hidden
                                className={clsx(
                                    'grid size-8 shrink-0 place-items-center rounded-full text-label',
                                    feito && 'bg-sage text-background',
                                    atual && 'bg-accent text-accent-foreground ring-4 ring-accent-soft',
                                    !feito && !atual && 'bg-surface-soft text-muted',
                                )}
                            >
                                {feito ? <Check size={16} strokeWidth={3} /> : numero}
                            </span>
                            {indice < PASSOS.length - 1 && (
                                <span aria-hidden className={clsx('mx-2 h-0.5 flex-1 rounded-full', numero < etapa ? 'bg-sage' : 'bg-line')} />
                            )}
                        </div>
                        <span className={clsx('pr-2 text-caption-medium', !feito && !atual && 'text-muted', atual && 'font-semibold text-foreground')}>
                            {numero === 3 && confirmacao === 'CODIGO' ? 'Entregue em mãos' : passo}
                            {feito && <span className='sr-only'> (concluído)</span>}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

export default LinhaDoTempo;
