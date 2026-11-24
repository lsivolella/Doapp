import { LoaderCircle, MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import InfoBanner from '@/components/InfoBanner';
import IniciarConversa from '@/features/bate-papo/IniciarConversa';
import RotuloNumerado from '@/components/RotuloNumerado';
import AcaoComConfirmacao from '@/features/reserva/AcaoComConfirmacao';
import CodigoEntrega from '@/features/reserva/CodigoEntrega';
import ConfirmarComCodigo from '@/features/reserva/ConfirmarComCodigo';
import LinhaDoTempo from '@/features/reserva/LinhaDoTempo';
import { useReserva } from '@/features/reserva/useReservas';
import AvisoPagina from '@/features/solicitacao/AvisoPagina';
import { tempoDesde } from '@/features/solicitacao/formatos';
import { cancelarReserva, confirmarReserva, receberReserva, revogarReserva } from '@/services/reservas';
import { rotuloSituacaoReserva, type Reserva } from '@/types/reserva';

function textoDoPedido(reserva: Reserva) {
    const nome = reserva.receptorNome ?? 'A pessoa';
    if (reserva.souDoador) {
        switch (reserva.situacao) {
            case 'PENDENTE': return `${nome} quer receber este item. Se você confirmar, as outras pessoas interessadas serão avisadas.`;
            case 'CONFIRMADA': return `Item reservado para ${nome}. Na entrega, confirme com o código de ${nome}.`;
            case 'ENTREGUE': return reserva.confirmacaoEntrega === 'CODIGO'
                ? `Você entregou o item em mãos para ${nome}, com o código. A doação está concluída.`
                : `${nome} confirmou que recebeu o item. A doação está concluída.`;
            case 'CANCELADA': return `${nome} desistiu do item.`;
            case 'REVOGADA': return 'Você desfez esta reserva. O item voltou a ficar disponível.';
            case 'ENCERRADA': return 'Você escolheu outra pessoa para este item, ou a doação expirou.';
        }
    }
    switch (reserva.situacao) {
        case 'PENDENTE': return 'Interesse registrado. Agora é só aguardar a resposta do doador.';
        case 'CONFIRMADA': return 'O doador reservou este item para você. Na entrega, mostre o código abaixo.';
        case 'ENTREGUE': return reserva.confirmacaoEntrega === 'CODIGO'
            ? 'Item entregue em mãos, confirmado com o código. A doação está concluída.'
            : 'Você confirmou que recebeu o item. A doação está concluída.';
        case 'CANCELADA': return 'Você desistiu deste item.';
        case 'REVOGADA': return 'O doador desfez a reserva. Se ele ainda estiver disponível, você pode demonstrar interesse de novo.';
        case 'ENCERRADA': return 'Este item foi reservado para outra pessoa ou a doação expirou.';
    }
}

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
    const podeConversar = situacao === 'PENDENTE' || situacao === 'CONFIRMADA' || situacao === 'ENTREGUE' || !!reserva.conversaId;

    return (
        <div className='mx-auto flex max-w-2xl flex-col gap-7 pt-4 pb-16 lg:pt-8'>
            <nav aria-label='Você está em' className='flex flex-wrap items-center gap-2 text-label text-muted'>
                <Link to={`/doacoes/${reserva.doacaoId}`} className='min-w-0 truncate underline-offset-4 hover:text-foreground hover:underline'>
                    {reserva.doacaoTitulo ?? 'Doação'}
                </Link>
                <span aria-hidden>›</span>
                <span aria-current='page' className='text-foreground'>Reserva</span>
            </nav>

            <header className='flex flex-col gap-3'>
                <RotuloNumerado>{reserva.doacaoTitulo ?? 'Doação'}</RotuloNumerado>
                <h1 className='text-title-1 font-semibold break-words md:text-[2.75rem]'>
                    {souDoador ? 'Interesse na sua doação' : 'Seu interesse'}
                </h1>
                <div className='flex flex-wrap items-center gap-3'>
                    <span className='inline-flex items-center gap-2 rounded-full bg-highlight-soft px-3 py-1.5 text-eyebrow'>
                        <span aria-hidden className='size-2 rounded-full bg-highlight' />
                        {rotuloSituacaoReserva(situacao)}
                    </span>
                    <p className='text-body text-muted'>Interesse registrado {tempoDesde(reserva.criadaEm)}</p>
                </div>
            </header>

            <section aria-label='Situação da reserva' className='flex flex-col gap-5 rounded-painel bg-surface p-5 shadow-card md:p-7'>
                <LinhaDoTempo situacao={situacao} confirmacao={reserva.confirmacaoEntrega} />
                {souDoador && reserva.receptorNome && (
                    <p className='flex items-center gap-3 text-title-3'>
                        <span aria-hidden className='grid size-10 place-items-center rounded-full bg-highlight-soft text-card-title'>
                            {reserva.receptorNome.charAt(0)}
                        </span>
                        {reserva.receptorNome}
                    </p>
                )}
                <p className='text-body-l'>{textoDoPedido(reserva)}</p>

                {souDoador && situacao === 'PENDENTE' && (
                    <AcaoComConfirmacao
                        rotulo='Confirmar reserva'
                        titulo='Reservar o item para esta pessoa?'
                        descricao='O item continua na lista como reservado e para de receber interessados. As outras pessoas interessadas serão avisadas.'
                        rotuloConfirmar='Sim, confirmar reserva'
                        executar={() => confirmarReserva(reserva.id)}
                        aoConcluir={atualizar}
                    />
                )}
                {souDoador && situacao === 'CONFIRMADA' && (
                    <ConfirmarComCodigo reservaId={reserva.id} aoConcluir={atualizar} />
                )}
                {souReceptor && situacao === 'CONFIRMADA' && reserva.codigoEntrega && (
                    <CodigoEntrega reservaId={reserva.id} codigo={reserva.codigoEntrega} />
                )}
                {souDoador && situacao === 'CONFIRMADA' && (
                    <AcaoComConfirmacao
                        rotulo='Desfazer reserva'
                        variant='outline'
                        titulo='Desfazer esta reserva?'
                        descricao='O item volta a ficar disponível. Quem não foi escolhido precisa demonstrar interesse de novo.'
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
                        rotulo={situacao === 'PENDENTE' ? 'Desistir do item' : 'Cancelar reserva'}
                        variant='outline'
                        titulo={situacao === 'PENDENTE' ? 'Desistir deste item?' : 'Cancelar esta reserva?'}
                        descricao='O item volta a ficar disponível para outras pessoas. Se mudar de ideia, é só demonstrar interesse de novo.'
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
                        rotulo={souDoador ? `Conversar com ${reserva.receptorNome ?? 'a pessoa interessada'}` : 'Conversar com o doador'}
                        variant={situacao === 'CONFIRMADA' ? 'primary' : 'secondary'}
                    />
                    <InfoBanner tone='safe' title='Combinando a entrega' icon={<MessageCircle size={18} className='text-sage' />}>
                        Combinem dia, hora e local pelo bate-papo. Seus contatos não aparecem para a outra pessoa.
                    </InfoBanner>
                </section>
            )}
        </div>
    );
}

export default DetalheReserva;
