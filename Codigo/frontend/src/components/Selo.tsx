import clsx from 'clsx';

export type TomSelo = 'disponivel' | 'reservada' | 'urgente' | 'entregue' | 'instituicao';

const TONS: Record<TomSelo, { fundo: string; ponto: string }> = {
    disponivel: { fundo: 'bg-sage-soft', ponto: 'bg-sage' },
    reservada: { fundo: 'bg-highlight-soft', ponto: 'bg-highlight' },
    urgente: { fundo: 'bg-accent-soft', ponto: 'bg-accent' },
    entregue: { fundo: 'bg-navy-soft', ponto: 'bg-navy' },
    instituicao: { fundo: 'bg-navy-soft', ponto: 'bg-navy' },
};

interface SeloProps {
    tom: TomSelo;
    children: string;
    className?: string;
}

/** Selo de situação em mono e maiúsculas, com um ponto colorido (ex.: DISPONÍVEL, URGENTE). */
function Selo({ tom, children, className }: SeloProps) {
    const { fundo, ponto } = TONS[tom];

    return (
        <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-eyebrow text-foreground', fundo, className)}>
            <span aria-hidden className={clsx('size-1.5 rounded-full', ponto)} />
            {children}
        </span>
    );
}

export default Selo;
