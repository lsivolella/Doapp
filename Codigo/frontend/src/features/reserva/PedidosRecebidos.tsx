import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import { tempoDesde } from '@/features/solicitacao/formatos';
import { rotuloSituacaoReserva } from '@/types/reserva';

import { usePedidosDaDoacao } from './useReservas';

interface PedidosRecebidosProps {
    doacaoId: string;
}

function PedidosRecebidos({ doacaoId }: PedidosRecebidosProps) {
    const { pedidos, carregando, erro } = usePedidosDaDoacao(doacaoId, true);
    const { hash } = useLocation();
    const secao = useRef<HTMLElement>(null);

    // O cartão do perfil leva para /doacoes/{id}#interessados: rola até a lista quando ela carrega.
    useEffect(() => {
        if (hash === '#interessados' && !carregando) secao.current?.scrollIntoView?.({ block: 'start' });
    }, [hash, carregando]);

    return (
        <section ref={secao} id='interessados' aria-labelledby='titulo-pedidos' className='flex flex-col gap-4 rounded-painel bg-surface p-5 shadow-card md:p-7'>
            <div className='flex flex-col gap-1'>
                <p className='text-eyebrow text-accent'>Sua doação</p>
                <h2 id='titulo-pedidos' className='text-title-3'>Interessados</h2>
                <p className='text-body text-muted'>Você escolhe quem recebe. As outras pessoas são avisadas, e dá para desfazer depois.</p>
            </div>
            {carregando && <p role='status' className='text-body text-muted'>Carregando…</p>}
            {erro && <p role='alert' className='text-body text-danger'>{erro}</p>}
            {!carregando && !erro && pedidos.length === 0 && (
                <p className='text-body text-muted'>Quando alguém tiver interesse neste item, a pessoa aparece aqui.</p>
            )}
            {pedidos.length > 0 && (
                <ul className='flex flex-col divide-y divide-line'>
                    {pedidos.map((pedido) => (
                        <li key={pedido.id} className='flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'>
                            <div className='flex min-w-0 items-center gap-3'>
                                <span aria-hidden className='grid size-10 shrink-0 place-items-center rounded-full bg-navy-soft text-card-title'>
                                    {(pedido.receptorNome ?? 'P').charAt(0)}
                                </span>
                                <span className='flex min-w-0 flex-col'>
                                <span className='text-card-title break-words'>{pedido.receptorNome ?? 'Pessoa interessada'}</span>
                                <span className='text-caption text-muted'>
                                    {rotuloSituacaoReserva(pedido.situacao)} · {tempoDesde(pedido.criadaEm)}
                                </span>
                                </span>
                            </div>
                            <Link
                                to={`/reservas/${pedido.id}`}
                                className={buttonClasses('secondary', 'min-h-11 px-5')}
                            >
                                Ver detalhes
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default PedidosRecebidos;
