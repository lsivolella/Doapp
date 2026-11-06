import { Link } from 'react-router';

import { tempoDesde } from '@/features/solicitacao/formatos';
import { rotuloSituacaoReserva } from '@/types/reserva';

import { usePedidosDaDoacao } from './useReservas';

interface PedidosRecebidosProps {
    doacaoId: string;
}

/** Lista de pedidos que o doador recebeu para a doação. Cada um abre na própria página, onde ele decide. */
function PedidosRecebidos({ doacaoId }: PedidosRecebidosProps) {
    const { pedidos, carregando, erro } = usePedidosDaDoacao(doacaoId, true);

    return (
        <section aria-labelledby='titulo-pedidos' className='flex flex-col gap-3 rounded-2xl border border-border/15 bg-surface p-5 md:p-7'>
            <h2 id='titulo-pedidos' className='text-section'>Pedidos recebidos</h2>
            {carregando && <p role='status' className='text-body text-muted'>Carregando…</p>}
            {erro && <p role='alert' className='text-body text-danger'>{erro}</p>}
            {!carregando && !erro && pedidos.length === 0 && (
                <p className='text-body text-muted'>Quando alguém pedir este item, o pedido aparece aqui.</p>
            )}
            {pedidos.length > 0 && (
                <ul className='flex flex-col divide-y divide-border/10'>
                    {pedidos.map((pedido) => (
                        <li key={pedido.id} className='flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'>
                            <div className='flex min-w-0 flex-col'>
                                <span className='text-subtitle-s break-words'>{pedido.receptorNome ?? 'Pessoa interessada'}</span>
                                <span className='text-caption text-muted'>
                                    {rotuloSituacaoReserva(pedido.situacao)} · pediu {tempoDesde(pedido.criadaEm)}
                                </span>
                            </div>
                            <Link
                                to={`/reservas/${pedido.id}`}
                                className='min-h-11 content-center text-button text-link underline underline-offset-4 hover:text-accent'
                            >
                                Ver pedido
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default PedidosRecebidos;
