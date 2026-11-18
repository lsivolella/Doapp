import { MessageCircle } from 'lucide-react';

import SeloVerificado, { EXPLICACAO_SELO } from '@/components/SeloVerificado';

function CardDoador({ nome, verificado = false }: { nome: string; verificado?: boolean }) {
    return (
        <section aria-label='Quem doa' className='flex items-center gap-4 rounded-card bg-surface p-4'>
            <span aria-hidden className='grid size-12 shrink-0 place-items-center rounded-full bg-highlight-soft font-display text-title-3'>
                {nome.charAt(0).toUpperCase()}
            </span>
            <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <p className='text-eyebrow text-muted'>Quem doa</p>
                <p className='truncate text-title-3'>{nome}</p>
                {verificado && (
                    <>
                        <SeloVerificado className='mt-1 self-start' />
                        <p className='text-caption text-muted'>{EXPLICACAO_SELO}</p>
                    </>
                )}
            </div>
            <MessageCircle size={20} className='shrink-0 text-faint' aria-hidden />
        </section>
    );
}

export default CardDoador;
