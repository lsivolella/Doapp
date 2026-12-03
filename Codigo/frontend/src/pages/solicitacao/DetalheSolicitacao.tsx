import clsx from 'clsx';
import { Clock, LoaderCircle, MapPin, Pencil, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import InfoBanner from '@/components/InfoBanner';
import RotuloNumerado from '@/components/RotuloNumerado';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import IniciarConversa from '@/features/bate-papo/IniciarConversa';
import BotaoCompartilhar from '@/features/compartilhar/BotaoCompartilhar';
import ListaSugestoes from '@/features/combinacao/ListaSugestoes';
import AvisoPagina from '@/features/solicitacao/AvisoPagina';
import CancelarSolicitacao from '@/features/solicitacao/CancelarSolicitacao';
import ExcluirSolicitacao from '@/features/solicitacao/ExcluirSolicitacao';
import { tempoDesde, textoLocalizacao } from '@/features/solicitacao/formatos';
import UrgenciaBadge from '@/features/solicitacao/UrgenciaBadge';
import { useSolicitacao } from '@/hooks/useSolicitacao';
import type { Solicitacao } from '@/types/solicitacao';

const SITUACAO_ENCERRADA = {
    CANCELADA: 'Este pedido foi cancelado e não aparece mais para as pessoas.',
    ATENDIDA: 'Este pedido já foi atendido.',
};

function AcoesDono({ solicitacao, atualizar }: { solicitacao: Solicitacao; atualizar: (s: Solicitacao) => void }) {
    if (solicitacao.deletadoEm) {
        return (
            <>
                <p className='text-body-l leading-snug'>Você excluiu este pedido. Ele não aparece para as pessoas.</p>
                <Link to='/itens-excluidos' className={buttonClasses('secondary', 'w-full')}>Ver itens excluídos</Link>
            </>
        );
    }
    const excluir = <ExcluirSolicitacao solicitacaoId={solicitacao.id} aoExcluir={atualizar} />;
    if (solicitacao.situacao !== 'ABERTA') {
        return (
            <>
                <p className='text-body-l leading-snug'>{SITUACAO_ENCERRADA[solicitacao.situacao]}</p>
                {excluir}
            </>
        );
    }
    return (
        <>
            <Link to={`/pedidos/${solicitacao.id}/editar`} className={buttonClasses('primary', 'w-full')}>
                <Pencil size={18} aria-hidden />
                Editar pedido
            </Link>
            <CancelarSolicitacao solicitacaoId={solicitacao.id} aoCancelar={atualizar} />
            {excluir}
        </>
    );
}

function AcoesVisitante({ solicitacao }: { solicitacao: Solicitacao }) {
    if (solicitacao.situacao !== 'ABERTA') {
        return <p className='text-body-l leading-snug'>Este pedido já foi encerrado.</p>;
    }
    return (
        <>
            <h2 className='hidden text-title-3 lg:block'>Tem algo assim para doar?</h2>
            <IniciarConversa inicio={{ solicitacaoId: solicitacao.id }} rotulo='Oferecer ajuda' variant='primary' />
            <p className='text-center text-caption leading-snug text-muted lg:text-left'>
                Converse com quem fez o pedido pelo bate-papo do Doapp, sem expor seus contatos.
            </p>
        </>
    );
}

function DetalheSolicitacao() {
    const { id } = useParams();
    const { state } = useLocation();
    const { solicitacao, carregando, erro, atualizar } = useSolicitacao(id);
    const aviso = (state as { aviso?: string } | null)?.aviso;
    const logado = useAutenticacao().situacao === 'logado';

    if (carregando) {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }
    if (erro || !solicitacao) return <AvisoPagina titulo='Algo deu errado' mensagem={erro ?? undefined} />;

    const local = textoLocalizacao(solicitacao.localizacao);

    return (
        <div className='mx-auto max-w-6xl pt-4 pb-44 lg:pt-8 lg:pb-16'>
            <div className='mb-6 flex items-center justify-between gap-4'>
                <nav aria-label='Você está em' className='flex min-w-0 flex-wrap items-center gap-2 text-label text-muted'>
                    <Link to='/' className='underline-offset-4 hover:text-foreground hover:underline'>Início</Link>
                    <span aria-hidden>›</span>
                    <span aria-current='page' className='min-w-0 truncate text-foreground'>{solicitacao.titulo}</span>
                </nav>
                {solicitacao.situacao === 'ABERTA' && (
                    <BotaoCompartilhar
                        item={{ tipo: 'pedido', id: solicitacao.id, titulo: solicitacao.titulo, localizacao: solicitacao.localizacao }}
                    />
                )}
            </div>

            {aviso && <InfoBanner className='mb-6' tone='highlight'>{aviso}</InfoBanner>}

            <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-12'>
                <article className='flex min-w-0 flex-col gap-8'>
                    {solicitacao.souDono && solicitacao.situacao === 'ABERTA' && !solicitacao.deletadoEm && (
                        <InfoBanner tone='highlight' icon={<ShieldCheck size={18} />}>
                            <strong>Este é o seu pedido.</strong> Só você vê os botões de editar e cancelar.
                        </InfoBanner>
                    )}

                    <header className='flex flex-col gap-3'>
                        <div className='flex flex-wrap gap-2'>
                            <UrgenciaBadge urgencia={solicitacao.urgencia} grande />
                            {solicitacao.categoria && (
                                <span className='inline-flex items-center rounded-full bg-surface-soft px-3.5 py-2 text-label'>
                                    {solicitacao.categoria.nome}
                                </span>
                            )}
                        </div>
                        <h1 className='text-title-1 font-semibold break-words md:text-[3.25rem] md:leading-[1.05]'>{solicitacao.titulo}</h1>
                        <div className='flex flex-wrap gap-x-5 gap-y-2 text-body text-muted'>
                            {local && (
                                <span className='inline-flex items-center gap-1.5'>
                                    <MapPin size={16} aria-hidden />
                                    {local}
                                </span>
                            )}
                            <span className='inline-flex items-center gap-1.5'>
                                <Clock size={16} aria-hidden />
                                Publicado {tempoDesde(solicitacao.dataCadastro)}
                            </span>
                        </div>
                    </header>

                    {solicitacao.souDono && solicitacao.situacao === 'ABERTA' && !solicitacao.deletadoEm && (
                        <section aria-labelledby='titulo-sugestoes' className='flex flex-col gap-4 rounded-painel bg-surface p-5 shadow-card md:p-7'>
                            <RotuloNumerado>Combinam com seu pedido</RotuloNumerado>
                            <h2 id='titulo-sugestoes' className='text-title-3'>Doações compatíveis</h2>
                            <ListaSugestoes
                                solicitacaoId={solicitacao.id}
                                textoVazio='Ainda não encontramos doações na sua cidade para este pedido. Quando surgir uma, ela aparece aqui.'
                            />
                        </section>
                    )}

                    {solicitacao.fotos[0] && (
                        <figure className='overflow-hidden rounded-[2rem] bg-accent-soft'>
                            <img
                                src={solicitacao.fotos[0].url}
                                alt={`Foto de referência: ${solicitacao.titulo}`}
                                className='max-h-96 w-full object-contain'
                            />
                        </figure>
                    )}

                    {solicitacao.descricao && (
                        <section className='flex flex-col gap-3'>
                            <RotuloNumerado numero='01' traco>Sobre o pedido</RotuloNumerado>
                            <h2 className='sr-only'>Sobre o pedido</h2>
                            <p className='text-body-l break-words whitespace-pre-line text-muted md:text-subtitle-l md:font-normal'>{solicitacao.descricao}</p>
                        </section>
                    )}

                    {local && (
                        <section className='flex flex-col gap-3'>
                            <RotuloNumerado numero='02' traco>Localização</RotuloNumerado>
                            <h2 className='sr-only'>Localização</h2>
                            <p className='text-body-l text-muted'>
                                {local}. A localização exata não é exibida: vocês combinam o local da entrega pela conversa.
                            </p>
                        </section>
                    )}
                </article>

                <aside className='flex flex-col gap-4 lg:sticky lg:top-6'>
                    <section
                        aria-label='Ações do pedido'
                        className={clsx(
                            'fixed inset-x-0 z-10 flex flex-col gap-2 border-t border-line bg-surface px-4 pt-3 lg:static lg:gap-3 lg:rounded-painel lg:border-0 lg:p-6 lg:shadow-card',
                            logado
                                ? 'bottom-[calc(3.9rem+env(safe-area-inset-bottom))] pb-3'
                                : 'bottom-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]',
                        )}
                    >
                        {solicitacao.souDono ? (
                            <AcoesDono solicitacao={solicitacao} atualizar={atualizar} />
                        ) : (
                            <AcoesVisitante solicitacao={solicitacao} />
                        )}
                    </section>

                    <InfoBanner tone='safe' title='Dicas de segurança' icon={<ShieldCheck size={18} className='text-sage' />}>
                        Combinem a entrega em um lugar público e movimentado. Não compartilhe seu endereço.
                    </InfoBanner>
                </aside>
            </div>
        </div>
    );
}

export default DetalheSolicitacao;
