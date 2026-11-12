import clsx from 'clsx';
import { Bell } from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'neutral' | 'highlight' | 'danger' | 'safe';

const TONES: Record<Tone, string> = {
    highlight: 'bg-highlight-soft',
    neutral: 'bg-surface-soft',
    danger: 'bg-danger-soft text-danger',
    safe: 'bg-sage-soft',
};

interface InfoBannerProps {
    title?: string;
    icon?: ReactNode;
    tone?: Tone;
    role?: 'alert' | 'status';
    className?: string;
    items?: ReactNode[];
    bullets?: boolean;
    children?: ReactNode;
}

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
