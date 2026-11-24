import { ChevronRight, Package } from 'lucide-react';
import { Link } from 'react-router';

import SolicitacaoCard from '@/features/solicitacao/SolicitacaoCard';
import type { Pedidos } from '@/types/perfil';
import { rotuloSituacaoReserva } from '@/types/reserva';

const LINK = 'block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function AbaPedidos({ pedidos, vazio }: { pedidos: Pedidos; vazio: string }) {
    const { solicitacoes, reservas } = pedidos;
    if (solicitacoes.length === 0 && reservas.length === 0) return <p className='py-8 text-body text-muted'>{vazio}</p>;

    return (
        <div className='flex flex-col gap-8'>
            {reservas.length > 0 && (
                <section aria-labelledby='titulo-itens-pedidos' className='flex flex-col gap-3'>
                    <h2 id='titulo-itens-pedidos' className='text-subtitle'>Itens que você quer</h2>
                    <ul className='flex flex-col gap-3'>
                        {reservas.map((reserva) => (
                            <li key={reserva.id}>
                                <Link to={`/reservas/${reserva.id}`} className={LINK}>
                                    <article className='flex items-center gap-3 rounded-2xl border border-border/15 bg-surface p-4 hover:bg-background'>
                                        <Package size={24} className='shrink-0 text-accent' aria-hidden />
                                        <div className='flex min-w-0 flex-1 flex-col gap-1'>
                                            <h3 className='truncate text-card-title'>{reserva.doacaoTitulo ?? 'Item'}</h3>
                                            <span className='text-caption text-muted'>{rotuloSituacaoReserva(reserva.situacao)}</span>
                                        </div>
                                        <ChevronRight size={20} aria-hidden />
                                    </article>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {solicitacoes.length > 0 && (
                <section aria-labelledby='titulo-pedidos-publicados' className='flex flex-col gap-3'>
                    <h2 id='titulo-pedidos-publicados' className='text-subtitle'>Pedidos de ajuda que você publicou</h2>
                    <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                        {solicitacoes.map((solicitacao) => (
                            <li key={solicitacao.id}>
                                <Link to={`/pedidos/${solicitacao.id}`} className={LINK}>
                                    <SolicitacaoCard
                                        titulo={solicitacao.titulo}
                                        descricao={solicitacao.descricao}
                                        nomeCategoria={solicitacao.categoria?.nome}
                                        urgencia={solicitacao.urgencia}
                                        localizacao={solicitacao.localizacao}
                                        fotoUrl={solicitacao.fotos[0]?.url}
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}

export default AbaPedidos;
