import { MapPin } from 'lucide-react';

import type { Localizacao } from '@/types/doacao';
import type { Urgencia } from '@/types/solicitacao';

import { textoLocalizacao } from './formatos';
import UrgenciaBadge from './UrgenciaBadge';

interface SolicitacaoCardProps {
    titulo: string;
    descricao?: string | null;
    nomeCategoria?: string;
    urgencia: Urgencia | null;
    localizacao: Localizacao | null;
    fotoUrl?: string;
}

function SolicitacaoCard({ titulo, descricao, nomeCategoria, urgencia, localizacao, fotoUrl }: SolicitacaoCardProps) {
    const local = textoLocalizacao(localizacao);

    return (
        <article className='flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card transition-shadow hover:shadow-lg'>
            {fotoUrl && (
                <div className='aspect-[16/10] bg-surface-soft'>
                    <img src={fotoUrl} alt='Foto de referência do pedido' className='size-full object-cover' />
                </div>
            )}
            <div className='flex flex-1 flex-col gap-3 p-5'>
                {(urgencia || nomeCategoria) && (
                    <div className='flex flex-wrap gap-2'>
                        {urgencia && <UrgenciaBadge urgencia={urgencia} />}
                        {nomeCategoria && (
                            <span className='rounded-full bg-surface-soft px-2.5 py-1 text-caption-medium'>{nomeCategoria}</span>
                        )}
                    </div>
                )}
                <h3 className='text-title-3 break-words'>{titulo.trim() || 'Título do pedido'}</h3>
                <p className='line-clamp-3 text-body break-words text-muted'>
                    {descricao?.trim() || 'A descrição do pedido aparece aqui.'}
                </p>
                <span className='mt-auto flex items-center gap-1 text-caption text-muted'>
                    <MapPin size={16} aria-hidden />
                    {local || 'Seu bairro'}
                </span>
            </div>
        </article>
    );
}

export default SolicitacaoCard;
