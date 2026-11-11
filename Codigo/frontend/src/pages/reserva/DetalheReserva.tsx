import { LoaderCircle, MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import InfoBanner from '@/components/InfoBanner';
import IniciarConversa from '@/features/bate-papo/IniciarConversa';
import AcaoComConfirmacao from '@/features/reserva/AcaoComConfirmacao';
import { useReserva } from '@/features/reserva/useReservas';
import AvisoPagina from '@/features/solicitacao/AvisoPagina';
import { tempoDesde } from '@/features/solicitacao/formatos';
import { cancelarReserva, confirmarReserva, receberReserva, revogarReserva } from '@/services/reservas';
import { rotuloSituacaoReserva, type Reserva } from '@/types/reserva';

/** O que a pessoa lê sobre o pedido, conforme o papel dela e a situação. */
function textoDoPedido(reserva: Reserva) {
    const nome = reserva.receptorNome ?? 'A pessoa';
    if (reserva.souDoador) {
        switch (reserva.situacao) {
            case 'PENDENTE': return `${nome} quer receber este item. Se você confirmar, os outros pedidos serão encerrados.`;
            case 'CONFIRMADA': return `Item reservado para ${nome}. Falta ela confirmar o recebimento.`;
            case 'ENTREGUE': return `${nome} confirmou que recebeu o item. A doação está concluída.`;
            case 'CANCELADA': return `${nome} desistiu do pedido.`;
            case 'REVOGADA': return 'Você desfez esta reserva. O item voltou a ficar disponível.';
            case 'ENCERRADA': return 'Este pedido foi encerrado porque você escolheu outro ou a doação expirou.';
        }
    }
    switch (reserva.situacao) {
        case 'PENDENTE': return 'Pedido enviado. Agora é só aguardar a resposta do doador.';
        case 'CONFIRMADA': return 'O doador reservou este item para você. Quando receber, confirme aqui.';
        case 'ENTREGUE': return 'Você confirmou que recebeu o item. A doação está concluída.';
        case 'CANCELADA': return 'Você cancelou este pedido.';
        case 'REVOGADA': return 'O doador desfez a reserva. Você pode pedir o item de novo se ele estiver disponível.';
        case 'ENCERRADA': return 'Este item foi reservado para outra pessoa ou a doação expirou.';
    }
}

/** Página de um pedido de reserva (`/reservas/:id`), onde doador e receptor acompanham e decidem. */
function DetalheReserva() {
    const { id } = useParams();
    const { reserva, carregando, erro, atualizar } = useReserva(id);

    if (carregando) {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }
    if (erro || !reserva) return <AvisoPagina titulo='Algo deu errado' mensagem={erro ?? undefined} />;

    const { souDoador, souReceptor, situacao } = reserva;
    // Num pedido encerrado ou desfeito não há o que combinar; só dá para rever uma conversa que já existia.
    const podeConversar = situacao === 'PENDENTE' || situacao === 'CONFIRMADA' || situacao === 'ENTREGUE' || !!reserva.conversaId;

    return (
        <div className='mx-auto flex max-w-xl flex-col gap-6 pt-6 pb-16'>
            <nav aria-label='Você está em' className='flex flex-wrap items-center gap-2 text-body text-muted'>
                <Link to={`/doacoes/${reserva.doacaoId}`} className='min-w-0 truncate underline-offset-4 hover:underline'>
                    {reserva.doacaoTitulo ?? 'Doação'}
                </Link>
                <span aria-hidden>/</span>
                <span aria-current='page' className='text-foreground'>Pedido</span>
            </nav>

            <header className='flex flex-col gap-3'>
                <h1 className='text-title-2 leading-tight break-words'>
                    {souDoador ? 'Pedido para a sua doação' : 'Seu pedido'}
                </h1>
                <span className='self-start rounded-full border border-border/20 bg-surface px-3.5 py-2 text-label font-bold'>
                    {rotuloSituacaoReserva(situacao)}
                </span>
                <p className='text-body text-muted'>Pedido feito {tempoDesde(reserva.criadaEm)}</p>
            </header>

            <section aria-label='Situação do pedido' className='flex flex-col gap-4 rounded-2xl border border-border/15 bg-surface p-5 md:p-7'>
                {souDoador && reserva.receptorNome && <p className='text-subtitle'>{reserva.receptorNome}</p>}
                <p className='text-body-l leading-snug'>{textoDoPedido(reserva)}</p>

                {souDoador && situacao === 'PENDENTE' && (
                    <AcaoComConfirmacao
                        rotulo='Confirmar reserva'
                        titulo='Reservar o item para esta pessoa?'
                        descricao='O item continua na lista, mas aparece como reservado e não recebe mais pedidos. Os outros pedidos pendentes serão encerrados.'
                        rotuloConfirmar='Sim, confirmar reserva'
                        executar={() => confirmarReserva(reserva.id)}
                        aoConcluir={atualizar}
                    />
                )}
                {souDoador && situacao === 'CONFIRMADA' && (
                    <AcaoComConfirmacao
                        rotulo='Desfazer reserva'
                        variant='outline'
                        titulo='Desfazer esta reserva?'
                        descricao='O item volta a ficar disponível. Quem foi dispensado precisa pedir de novo.'
                        rotuloConfirmar='Sim, desfazer reserva'
                        executar={() => revogarReserva(reserva.id)}
                        aoConcluir={atualizar}
                    />
                )}

                {souReceptor && situacao === 'CONFIRMADA' && (
                    <AcaoComConfirmacao
                        rotulo='Já recebi o item'
                        titulo='Você recebeu o item?'
                        descricao='Isso conclui a doação. Ela deixa de aparecer na página inicial e na busca, e fica no seu histórico.'
                        rotuloConfirmar='Sim, recebi'
                        executar={() => receberReserva(reserva.id)}
                        aoConcluir={atualizar}
                    />
                )}
                {souReceptor && (situacao === 'PENDENTE' || situacao === 'CONFIRMADA') && (
                    <AcaoComConfirmacao
                        rotulo={situacao === 'PENDENTE' ? 'Cancelar pedido' : 'Cancelar reserva'}
                        variant='outline'
                        titulo={situacao === 'PENDENTE' ? 'Cancelar este pedido?' : 'Cancelar esta reserva?'}
                        descricao='O item volta a ficar disponível para outras pessoas. Se mudar de ideia, você pode pedir de novo.'
                        rotuloConfirmar='Sim, cancelar'
                        executar={() => cancelarReserva(reserva.id)}
                        aoConcluir={atualizar}
                    />
                )}

                <Link to={`/doacoes/${reserva.doacaoId}`} className={buttonClasses('secondary', 'w-full')}>Ver a doação</Link>
            </section>

            {podeConversar && (
                <section aria-label='Combinar a entrega' className='flex flex-col gap-3'>
                    <IniciarConversa
                        inicio={{ reservaId: reserva.id }}
                        rotulo={souDoador ? `Conversar com ${reserva.receptorNome ?? 'quem pediu'}` : 'Conversar com o doador'}
                        variant={situacao === 'CONFIRMADA' ? 'primary' : 'secondary'}
                    />
                    <InfoBanner title='Combinando a entrega' icon={<MessageCircle size={18} />}>
                        Combinem dia, hora e local pelo bate-papo. Seus contatos não aparecem para a outra pessoa.
                    </InfoBanner>
                </section>
            )}
        </div>
    );
}

export default DetalheReserva;
