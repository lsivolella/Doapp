import clsx from 'clsx';
import { Bell } from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'neutral' | 'highlight' | 'danger' | 'safe';

const TONES: Record<Tone, string> = {
    highlight: 'bg-highlight-soft',
    neutral: 'bg-surface-soft',
    danger: 'bg-danger-soft text-danger',
    /** Avisos de segurança e privacidade. */
    safe: 'bg-sage-soft',
};

interface InfoBannerProps {
    title?: string;
    /** Ícone à esquerda; o padrão é o sino. */
    icon?: ReactNode;
    tone?: Tone;
    /** Use `alert` para avisos que precisam ser anunciados na hora, como erros. */
    role?: 'alert' | 'status';
    className?: string;
    /** Itens do aviso, um por linha, alinhados ao título. */
    items?: ReactNode[];
    /** Mostra um marcador (bolinha) antes de cada item. Por padrão, os itens aparecem sem marcador. */
    bullets?: boolean;
    /** Texto livre, no lugar de `items`. */
    children?: ReactNode;
}

/** Caixa de informação com ícone, título e conteúdo: dicas, avisos, privacidade e pendências de formulário. */
function InfoBanner({ title, icon, tone = 'highlight', role, className, items, bullets = false, children }: InfoBannerProps) {
    return (
        <div role={role} className={clsx('grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 rounded-card p-4', TONES[tone], className)}>
            <span className='mt-0.5 shrink-0' aria-hidden>
                {icon ?? <Bell size={18} />}
            </span>
            <div className='flex flex-col gap-1.5 text-body leading-snug'>
                {title && <p className='text-subtitle-s'>{title}</p>}
                {items && items.length > 0 && (
                    <ul className='flex flex-col gap-1'>
                        {items.map((item, indice) => (
                            <li key={indice} className={bullets ? "relative pl-4 before:absolute before:left-0 before:content-['•']" : undefined}>
                                {item}
                            </li>
                        ))}
                    </ul>
                )}
                {children && <div>{children}</div>}
            </div>
        </div>
    );
}

export default InfoBanner;
