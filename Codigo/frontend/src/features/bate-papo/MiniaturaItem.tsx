import clsx from 'clsx';
import { Gift, HandHelping } from 'lucide-react';

import type { ItemConversa } from '@/types/conversa';

/** Miniatura do item da conversa: a foto, ou um ícone de doação/pedido quando não há foto. */
function MiniaturaItem({ item, className }: { item: ItemConversa; className?: string }) {
    const Icone = item.tipo === 'DOACAO' ? Gift : HandHelping;
    return item.fotoUrl ? (
        <img src={item.fotoUrl} alt='' className={clsx('shrink-0 rounded-xl bg-border/10 object-cover', className)} />
    ) : (
        <span aria-hidden className={clsx('grid shrink-0 place-items-center rounded-xl bg-highlight/25 text-foreground/70', className)}>
            <Icone size={22} />
        </span>
    );
}

export default MiniaturaItem;
