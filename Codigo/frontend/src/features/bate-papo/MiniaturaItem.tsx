import clsx from 'clsx';
import { Gift, HandHelping } from 'lucide-react';

import type { ItemConversa } from '@/types/conversa';

function MiniaturaItem({ item, className }: { item: ItemConversa; className?: string }) {
    const Icone = item.tipo === 'DOACAO' ? Gift : HandHelping;
    return item.fotoUrl ? (
        <img src={item.fotoUrl} alt='' className={clsx('shrink-0 rounded-2xl bg-surface-soft object-cover', className)} />
    ) : (
        <span
            aria-hidden
            className={clsx(
                'grid shrink-0 place-items-center rounded-2xl',
                item.tipo === 'DOACAO' ? 'bg-sage-soft text-sage' : 'bg-accent-soft text-accent',
                className,
            )}
        >
            <Icone size={22} />
        </span>
    );
}

export default MiniaturaItem;
