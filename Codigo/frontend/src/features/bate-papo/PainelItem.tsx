import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import type { Conversa } from '@/types/conversa';

import { caminhoDoItem, rotuloTipoItem } from './itens';
import MiniaturaItem from './MiniaturaItem';

function PainelItem({ conversa }: { conversa: Conversa }) {
    const { item, reserva } = conversa;

    return (
        <section aria-label={`Sobre ${rotuloTipoItem(item) === 'Doação' ? 'a doação' : 'o pedido'}`} className='flex flex-col gap-4'>
            <p className='text-eyebrow text-muted'>Sobre {rotuloTipoItem(item) === 'Doação' ? 'a doação' : 'o pedido'}</p>
            <MiniaturaItem item={item} className='aspect-[4/3] w-full rounded-card' />
            <div className='flex flex-col gap-1'>
                <p className='text-eyebrow text-accent'>{rotuloTipoItem(item)}</p>
                <p className='text-title-3 break-words'>{item.titulo ?? 'Item removido'}</p>
            </div>
            <div className='flex flex-col gap-2'>
                {reserva && (
                    <Link to={`/reservas/${reserva.id}`} className={buttonClasses('dark', 'w-full')}>Acompanhar a reserva</Link>
                )}
                <Link to={caminhoDoItem(item)} className={buttonClasses('secondary', 'w-full')}>
                    Ver {rotuloTipoItem(item) === 'Doação' ? 'a doação' : 'o pedido'}
                </Link>
            </div>
            <p className='flex items-start gap-2 rounded-card bg-sage-soft p-3 text-caption'>
                <ShieldCheck size={16} className='mt-0.5 shrink-0 text-sage' aria-hidden />
                Combine a entrega num lugar público e movimentado.
            </p>
        </section>
    );
}

export default PainelItem;
