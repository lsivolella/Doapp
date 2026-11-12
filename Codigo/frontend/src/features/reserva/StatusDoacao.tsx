import clsx from 'clsx';

import type { SituacaoDoacao } from '@/types/doacao';

const STATUS: Partial<Record<SituacaoDoacao, { rotulo: string; fundo: string; ponto: string }>> = {
    DISPONIVEL: { rotulo: 'Disponível', fundo: 'bg-sage-soft', ponto: 'bg-sage' },
    RESERVADA: { rotulo: 'Reservada', fundo: 'bg-highlight-soft', ponto: 'bg-highlight' },
    ENTREGUE: { rotulo: 'Entregue', fundo: 'bg-navy-soft', ponto: 'bg-navy' },
    EXPIRADA: { rotulo: 'Expirada', fundo: 'bg-surface-soft', ponto: 'bg-faint' },
};

interface StatusDoacaoProps {
    situacao: SituacaoDoacao;
}

function StatusDoacao({ situacao }: StatusDoacaoProps) {
    const status = STATUS[situacao];
    if (!status) return null;

    return (
        <span className={clsx('inline-flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-eyebrow text-foreground', status.fundo)}>
            <span aria-hidden className={clsx('size-2 rounded-full', status.ponto)} />
            <span>Status: {status.rotulo}</span>
        </span>
    );
}

export default StatusDoacao;
