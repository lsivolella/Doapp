import clsx from 'clsx';
import type { ReactNode } from 'react';

export type TomBlocoIcone = 'sage' | 'accent' | 'highlight' | 'navy' | 'neutro' | 'destaque';

const TONS: Record<TomBlocoIcone, string> = {
    sage: 'bg-sage-soft text-sage',
    accent: 'bg-accent-soft text-accent',
    highlight: 'bg-highlight-soft text-highlight',
    navy: 'bg-navy-soft text-navy',
    neutro: 'bg-surface-soft text-foreground',
    destaque: 'bg-accent text-accent-foreground',
};

const TAMANHOS = {
    sm: 'size-10 rounded-xl',
    md: 'size-12 rounded-2xl',
    lg: 'size-16 rounded-2xl',
} as const;

interface BlocoIconeProps {
    children: ReactNode;
    tom?: TomBlocoIcone;
    tamanho?: keyof typeof TAMANHOS;
    className?: string;
}

function BlocoIcone({ children, tom = 'sage', tamanho = 'md', className }: BlocoIconeProps) {
    return (
        <span aria-hidden className={clsx('grid shrink-0 place-items-center', TONS[tom], TAMANHOS[tamanho], className)}>
            {children}
        </span>
    );
}

export default BlocoIcone;
