import { Clock, MapPin, MessageCircle, Pencil, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';

import AvisoPagina from '@/components/solicitacao/AvisoPagina';
import CancelarSolicitacao from '@/components/solicitacao/CancelarSolicitacao';
import { botaoPrimario } from '@/components/solicitacao/estilos';
import { tempoDesde, textoLocalizacao } from '@/components/solicitacao/formatos';
import UrgenciaBadge from '@/components/solicitacao/UrgenciaBadge';
import { useSolicitacao } from '@/hooks/useSolicitacao';
import type { Solicitacao } from '@/services/solicitacoes';

const SITUACAO_ENCERRADA = {
    CANCELADA: 'Este pedido foi cancelado e não aparece mais para as pessoas.',
    ATENDIDA: 'Este pedido já foi atendido.',
};

function AcoesDono({ solicitacao, atualizar }: { solicitacao: Solicitacao; atualizar: (s: Solicitacao) => void }) {
    if (solicitacao.situacao !== 'ABERTA') {
        return <p className="text-body-l leading-normal">{SITUACAO_ENCERRADA[solicitacao.situacao]}</p>;
    }
    return (
        <>
            <Link to={`/pedidos/${solicitacao.id}/editar`} className={botaoPrimario}>
                <Pencil className="size-5" aria-hidden />
                Editar pedido
            </Link>
            <CancelarSolicitacao solicitacaoId={solicitacao.id} aoCancelar={atualizar} />
        </>
    );
}

function AcoesVisitante({ solicitacao }: { solicitacao: Solicitacao }) {
    if (solicitacao.situacao !== 'ABERTA') {
        return <p className="text-body-l leading-normal">Este pedido já foi encerrado.</p>;
    }
    // O bate-papo é a issue #16 (Sprint 2): até lá o botão fica visível, mas desabilitado.
    return (
        <>
            <h2 className="hidden text-subtitle-l leading-snug lg:block">Tem algo assim para doar?</h2>
            <button type="button" disabled aria-describedby="aviso-bate-papo" className={botaoPrimario}>
                <MessageCircle className="size-5" aria-hidden />
                Oferecer ajuda
            </button>
            <p id="aviso-bate-papo" className="text-center text-caption leading-normal text-muted lg:text-left lg:text-body">
                Em breve você vai poder conversar com quem fez o pedido, sem expor seus contatos.
            </p>
        </>
    );
}

function DetalheSolicitacao() {
    const { id } = useParams();
    const { state } = useLocation();
    const { solicitacao, carregando, erro, atualizar } = useSolicitacao(id);
    const aviso = (state as { aviso?: string } | null)?.aviso;

    if (carregando) {
        return (
            <p role="status" className="px-4 py-16 text-center text-body-l text-muted">
                Carregando pedido…
            </p>
        );
    }
    if (erro || !solicitacao) return <AvisoPagina titulo={erro ?? 'Não encontramos este pedido.'} />;

    const local = textoLocalizacao(solicitacao.localizacao);

    return (
        <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-44 md:px-6 lg:pb-16">
            <nav aria-label="Você está em" className="mb-6 flex flex-wrap items-center gap-2 text-body text-muted">
                <Link to="/" className="font-medium underline-offset-4 hover:underline">
                    Início
                </Link>
                <span aria-hidden>/</span>
                <span aria-current="page" className="min-w-0 truncate text-foreground">
                    {solicitacao.titulo}
                </span>
            </nav>

            {aviso && (
                <p role="status" className="mb-6 rounded-xl bg-highlight p-4 text-body-l">
                    {aviso}
                </p>
            )}

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
                <article className="flex min-w-0 flex-1 flex-col gap-6">
                    {solicitacao.souDono && solicitacao.situacao === 'ABERTA' && (
                        <p className="rounded-xl border border-border/15 bg-surface p-4 text-body leading-normal">
                            <strong>Este é o seu pedido.</strong> Só você vê os botões de editar e cancelar.
                        </p>
                    )}

                    <header className="flex flex-col gap-3.5">
                        <div className="flex flex-wrap gap-2">
                            <UrgenciaBadge urgencia={solicitacao.urgencia} grande />
                            {solicitacao.categoria && (
                                <span className="rounded-full border border-border/20 bg-surface px-3.5 py-2 text-label">
                                    {solicitacao.categoria.nome}
                                </span>
                            )}
                        </div>
                        <h1 className="text-title-2 leading-tight break-words md:text-display">{solicitacao.titulo}</h1>
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-body-l text-muted">
                            {local && (
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="size-4.5" aria-hidden />
                                    {local}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="size-4.5" aria-hidden />
                                Publicado {tempoDesde(solicitacao.dataCadastro)}
                            </span>
                        </div>
                    </header>

                    {solicitacao.descricao && (
                        <section className="flex flex-col gap-3 rounded-3xl border border-border/15 bg-surface p-5 md:p-7">
                            <h2 className="text-section">Sobre o pedido</h2>
                            <p className="text-body-l leading-relaxed break-words whitespace-pre-line">
                                {solicitacao.descricao}
                            </p>
                        </section>
                    )}

                    {local && (
                        <section className="flex items-start gap-4 rounded-3xl border border-border/15 bg-surface p-5 md:p-7">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-border/35 bg-background">
                                <MapPin className="size-5" aria-hidden />
                            </span>
                            <div className="flex flex-col gap-1.5">
                                <h2 className="text-section">Região aproximada</h2>
                                <p className="text-body-l leading-normal text-muted">
                                    {local}. O endereço exato nunca é mostrado: vocês combinam o local da entrega pela
                                    conversa.
                                </p>
                            </div>
                        </section>
                    )}
                </article>

                <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:w-96">
                    {/* No celular, as ações ficam fixas no rodapé da tela (F16). */}
                    <section
                        aria-label="Ações do pedido"
                        className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-border/15 bg-surface px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:static lg:gap-4 lg:rounded-3xl lg:border lg:p-6"
                    >
                        {solicitacao.souDono ? (
                            <AcoesDono solicitacao={solicitacao} atualizar={atualizar} />
                        ) : (
                            <AcoesVisitante solicitacao={solicitacao} />
                        )}
                    </section>

                    <section className="flex items-start gap-3.5 rounded-3xl border border-border/15 bg-surface p-5">
                        <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
                        <div className="flex flex-col gap-1.5">
                            <h2 className="text-subtitle">Dicas de segurança</h2>
                            <p className="text-body leading-normal text-muted">
                                Combinem a entrega em um lugar público e movimentado. Não compartilhe seu endereço.
                            </p>
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
}

export default DetalheSolicitacao;
