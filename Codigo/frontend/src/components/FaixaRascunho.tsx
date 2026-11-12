import { Pencil } from 'lucide-react';
import { Link } from 'react-router';

import { useAgora } from '@/hooks/useAgora';
import { tempoDesde } from '@/utils/datas';

import { buttonClasses } from './Button/buttonStyles';

interface FaixaRascunhoProps {
    titulo: string | null;
    salvoEm: string;
    destino: string;
}

function FaixaRascunho({ titulo, salvoEm, destino }: FaixaRascunhoProps) {
    const agora = useAgora();

    return (
        <section
            aria-label='Rascunho em andamento'
            className='flex flex-wrap items-center gap-x-4 gap-y-3 rounded-card bg-surface-soft p-4 md:px-6'
        >
            <Pencil size={22} className='shrink-0 text-foreground' aria-hidden />
            <div className='flex min-w-0 flex-1 basis-48 flex-col gap-0.5'>
                <p className='font-display text-card-title'>
                    Continuar rascunho: <span className='break-words'>{titulo || 'item sem nome'}</span>
                </p>
                <p className='text-caption text-muted'>Salvo {tempoDesde(salvoEm, agora)}</p>
            </div>
            <Link to={destino} className={buttonClasses('dark', 'w-full sm:w-auto')}>Continuar</Link>
        </section>
    );
}

export default FaixaRascunho;
