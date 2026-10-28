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
}

/** Cartão do pedido como as outras pessoas o veem. Também serve de pré-visualização no cadastro. */
function SolicitacaoCard({ titulo, descricao, nomeCategoria, urgencia, localizacao }: SolicitacaoCardProps) {
    const local = textoLocalizacao(localizacao);

    return (
        <article className="flex flex-col gap-3 rounded-2xl border border-border/15 bg-surface p-5">
            <div className="flex flex-wrap gap-2">
                {urgencia && <UrgenciaBadge urgencia={urgencia} />}
                {nomeCategoria && (
                    <span className="rounded-full bg-background px-2.5 py-1.5 text-caption-medium">{nomeCategoria}</span>
                )}
                {!urgencia && !nomeCategoria && (
                    <span className="rounded-full bg-background px-2.5 py-1.5 text-caption text-muted">
                        Categoria e urgência na próxima etapa
                    </span>
                )}
            </div>
            <h3 className="text-subtitle-l leading-snug break-words">{titulo.trim() || 'Título do seu pedido'}</h3>
            {descricao?.trim() && (
                <p className="line-clamp-3 text-body leading-normal break-words text-muted">{descricao}</p>
            )}
            <p className="flex items-center gap-1.5 text-body text-muted">
                <MapPin className="size-4 shrink-0" aria-hidden />
                {local || 'Seu bairro'}
            </p>
        </article>
    );
}

export default SolicitacaoCard;
