import clsx from 'clsx';
import { CheckCircle2, Clock, Lock, PackageCheck } from 'lucide-react';

import type { SituacaoDoacao } from '@/types/doacao';

const STATUS: Partial<Record<SituacaoDoacao, { rotulo: string; icone: typeof Clock }>> = {
    DISPONIVEL: { rotulo: 'Disponível', icone: CheckCircle2 },
    RESERVADA: { rotulo: 'Reservada', icone: Lock },
    ENTREGUE: { rotulo: 'Entregue', icone: PackageCheck },
    EXPIRADA: { rotulo: 'Expirada', icone: Clock },
};

interface StatusDoacaoProps {
    situacao: SituacaoDoacao;
}

/** Selo com ícone e texto para o status da doação (RF11), sem depender só da cor. Reservada usa o destaque do tema. */
function StatusDoacao({ situacao }: StatusDoacaoProps) {
    const status = STATUS[situacao];
    if (!status) return null;
    const Icone = status.icone;

    return (
        <span
            className={clsx(
                'inline-flex items-center gap-1.5 self-start rounded-full px-3.5 py-2 text-label font-bold text-foreground',
                situacao === 'RESERVADA' ? 'bg-highlight' : 'border border-border/20 bg-surface',
            )}
        >
            <Icone className='size-4' strokeWidth={2.5} aria-hidden />
            <span>Status: {status.rotulo}</span>
        </span>
    );
}

export default StatusDoacao;
