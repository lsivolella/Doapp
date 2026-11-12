import { ImageOff, MapPin, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import Button from '@/components/Button/Button';
import ConfirmDialog from '@/components/ConfirmDialog';
import { textoLocalizacao } from '@/features/solicitacao/formatos';
import UrgenciaBadge from '@/features/solicitacao/UrgenciaBadge';
import { ApiError } from '@/services/api';
import { aceitarSugestao, recusarSugestao } from '@/services/combinacoes';
import type { Combinacao } from '@/types/combinacao';

interface SugestaoCardProps {
    sugestao: Combinacao;
    aoRecusar: (id: string) => void;
}

function SugestaoCard({ sugestao, aoRecusar }: SugestaoCardProps) {
    const navigate = useNavigate();
    const [enviando, setEnviando] = useState<'aceitar' | 'recusar' | null>(null);
    const [confirmando, setConfirmando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const { doacao, pedido } = sugestao;
    const foto = doacao.fotos[0]?.url;
    const titulo = doacao.titulo ?? 'Doação';

    async function aceitar() {
        setEnviando('aceitar');
        setErro(null);
        try {
            const reserva = await aceitarSugestao(sugestao.id);
            navigate(`/reservas/${reserva.id}`);
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível aceitar. Tente de novo em instantes.');
            setEnviando(null);
        }
    }

    async function recusar() {
        setEnviando('recusar');
        setErro(null);
        try {
            await recusarSugestao(sugestao.id);
            aoRecusar(sugestao.id);
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível recusar. Tente de novo em instantes.');
            setConfirmando(false);
            setEnviando(null);
        }
    }

    return (
        <article className='flex flex-col overflow-hidden rounded-painel bg-surface shadow-card'>
            <div className='relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-sage-soft'>
                {foto
                    ? <img src={foto} alt='' className='size-full object-cover' />
                    : <ImageOff size={36} className='text-sage' aria-label='Sem foto' />}
                <span className='absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-eyebrow text-background'>
                    <Sparkles size={12} className='text-highlight' aria-hidden />
                    Combina com você
                </span>
            </div>
            <div className='flex flex-1 flex-col gap-3 p-5'>
                <div className='flex flex-col gap-2'>
                    <div><UrgenciaBadge urgencia={pedido.urgencia} /></div>
                    <p className='text-caption text-muted'>
                        Para o seu pedido{' '}
                        <Link to={`/pedidos/${pedido.id}`} className='underline underline-offset-4'>{pedido.titulo}</Link>
                    </p>
                </div>
                <h3 className='text-title-3 break-words'>
                    <Link to={`/doacoes/${doacao.id}`} className='underline-offset-4 hover:underline'>{titulo}</Link>
                </h3>
                {doacao.descricao && <p className='line-clamp-3 text-body break-words text-muted'>{doacao.descricao}</p>}
                <span className='flex items-center gap-1 text-caption text-muted'>
                    <MapPin size={16} aria-hidden />
                    {textoLocalizacao(doacao.localizacao)}
                </span>
                {erro && <p role='alert' className='rounded-card bg-danger-soft p-3 text-caption text-danger'>{erro}</p>}
                <div className='mt-auto flex flex-wrap gap-2 pt-1'>
                    <Button onClick={aceitar} loading={enviando === 'aceitar'} disabled={enviando !== null} className='flex-1'>
                        Aceitar e pedir
                    </Button>
                    <Button variant='secondary' onClick={() => setConfirmando(true)} disabled={enviando !== null} className='flex-1'>
                        Recusar
                    </Button>
                </div>
            </div>

            <ConfirmDialog
                open={confirmando}
                title='Recusar esta sugestão?'
                description={`"${titulo}" não será mais sugerida para este pedido.`}
                onCancel={() => setConfirmando(false)}
            >
                <Button variant='outline' onClick={() => setConfirmando(false)} disabled={enviando !== null}>Voltar</Button>
                <Button onClick={recusar} loading={enviando === 'recusar'}>Sim, recusar</Button>
            </ConfirmDialog>
        </article>
    );
}

export default SugestaoCard;
