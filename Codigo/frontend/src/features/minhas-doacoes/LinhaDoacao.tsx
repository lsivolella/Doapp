import { ImageOff } from 'lucide-react';
import { Link } from 'react-router';

import BlocoIcone from '@/components/BlocoIcone';
import { buttonClasses } from '@/components/Button/buttonStyles';
import Selo from '@/components/Selo';
import { useAgora } from '@/hooks/useAgora';
import type { Doacao } from '@/types/doacao';
import { formatarData, tempoDesde } from '@/utils/datas';
import { plural } from '@/utils/texto';

import { SELO_DA_SITUACAO } from './abas';
import MenuAcoes, { type AcaoMenu } from './MenuAcoes';

interface LinhaDoacaoProps {
    doacao: Doacao;
    onCancelar: (doacao: Doacao) => void;
    onDescartar: (doacao: Doacao) => void;
    onExcluir: (doacao: Doacao) => void;
}

function detalhe(doacao: Doacao, agora: Date) {
    switch (doacao.situacao) {
        case 'DISPONIVEL': {
            const pedidos = plural(doacao.totalPedidos ?? 0, 'interessado', 'interessados');
            return doacao.publicadaEm ? `${pedidos} · publicada ${tempoDesde(doacao.publicadaEm, agora)}` : pedidos;
        }
        case 'RESERVADA':
            return doacao.reservadaEm ? `Reservada ${tempoDesde(doacao.reservadaEm, agora)}` : 'Reservada';
        case 'ENTREGUE':
            return doacao.entregueEm ? `Entregue em ${formatarData(doacao.entregueEm)}` : 'Entregue';
        case 'CANCELADA':
            return `Cancelada em ${formatarData(doacao.atualizadaEm)}`;
        case 'EXPIRADA':
            return doacao.expiraEm ? `O prazo terminou em ${formatarData(doacao.expiraEm)}` : 'O prazo terminou';
        case 'RASCUNHO':
            return `Salvo ${tempoDesde(doacao.atualizadaEm, agora)}`;
    }
}

function acaoPrincipal(doacao: Doacao) {
    const pagina = `/doacoes/${doacao.id}`;
    const pedidos = doacao.totalPedidos ?? 0;
    switch (doacao.situacao) {
        case 'DISPONIVEL':
            return pedidos > 0
                ? { rotulo: `Ver ${plural(pedidos, 'interessado', 'interessados')}`, para: `${pagina}#interessados`, variante: 'primary' as const }
                : { rotulo: 'Ver doação', para: pagina, variante: 'secondary' as const };
        case 'RESERVADA':
            return { rotulo: 'Ver reserva', para: pagina, variante: 'secondary' as const };
        case 'RASCUNHO':
            return { rotulo: 'Continuar', para: `/adicionar/item/${doacao.id}`, variante: 'dark' as const };
        default:
            return { rotulo: 'Ver doação', para: pagina, variante: 'secondary' as const };
    }
}

function acoesDoMenu(doacao: Doacao, onCancelar: () => void, onDescartar: () => void, onExcluir: () => void): AcaoMenu[] {
    if (doacao.situacao === 'RASCUNHO') {
        return [
            { rotulo: 'Continuar cadastro', para: `/adicionar/item/${doacao.id}` },
            { rotulo: 'Descartar rascunho', aoEscolher: onDescartar, perigo: true },
        ];
    }
    const ver: AcaoMenu = { rotulo: 'Ver doação', para: `/doacoes/${doacao.id}` };
    const excluir: AcaoMenu = { rotulo: 'Excluir doação', aoEscolher: onExcluir, perigo: true };
    if (doacao.situacao === 'RESERVADA') return [ver];
    if (doacao.situacao !== 'DISPONIVEL') return [ver, excluir];
    return [
        ver,
        { rotulo: 'Editar', para: `/doacoes/${doacao.id}/editar` },
        { rotulo: 'Cancelar doação', aoEscolher: onCancelar, perigo: true },
        excluir,
    ];
}

function LinhaDoacao({ doacao, onCancelar, onDescartar, onExcluir }: LinhaDoacaoProps) {
    const agora = useAgora();
    const titulo = doacao.titulo || 'Item sem nome';
    const selo = SELO_DA_SITUACAO[doacao.situacao];
    const principal = acaoPrincipal(doacao);
    const capa = doacao.fotos[0]?.url;

    return (
        <article className='flex flex-wrap items-center gap-4 rounded-painel bg-surface p-4 shadow-card md:flex-nowrap md:gap-6 md:p-5'>
            {capa
                ? <img src={capa} alt='' className='size-18 shrink-0 rounded-2xl object-cover md:size-22' />
                : <BlocoIcone tom='sage' className='size-18 rounded-2xl md:size-22'><ImageOff size={28} /></BlocoIcone>}

            <div className='flex min-w-0 flex-1 basis-40 flex-col gap-1.5'>
                <div className='flex flex-wrap items-center gap-x-3 gap-y-1.5'>
                    <h2 className='font-display text-card-title break-words'>{titulo}</h2>
                    <Selo tom={selo.tom}>{selo.rotulo}</Selo>
                </div>
                <p className='text-body text-muted'>{detalhe(doacao, agora)}</p>
            </div>

            <div className='flex w-full items-center gap-3 md:w-auto'>
                <Link to={principal.para} className={buttonClasses(principal.variante, 'flex-1 md:flex-none')}>
                    {principal.rotulo}
                </Link>
                <MenuAcoes
                    rotulo={`Mais ações para ${titulo}`}
                    acoes={acoesDoMenu(doacao, () => onCancelar(doacao), () => onDescartar(doacao), () => onExcluir(doacao))}
                />
            </div>
        </article>
    );
}

export default LinhaDoacao;
