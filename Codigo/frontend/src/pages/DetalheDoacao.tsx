import { Clock, LoaderCircle, MapPin, MessageCircle, ShieldCheck, Star } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { useEffect, useState } from 'react';

import Button from '@/components/Button/Button';
import InfoBanner from '@/components/InfoBanner';
import AvisoPagina from '@/features/solicitacao/AvisoPagina';
import { tempoDesde, textoLocalizacao } from '@/features/solicitacao/formatos';
import { ApiError } from '@/services/api';
import { buscarDoacao } from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';
import { rotuloCondicao, rotuloFormaEntrega } from '@/types/doacao';
import { buttonClasses } from '@/components/Button/buttonStyles';

function useDoacao(id: string | undefined) {
    type Resultado = { id: string; doacao: Doacao | null; erro: string | null };
    const [resultado, setResultado] = useState<Resultado | null>(null);

    useEffect(() => {
        if (!id) return;
        let ativo = true;
        buscarDoacao(id)
            .then((doacao) => ativo && setResultado({ id, doacao, erro: null }))
            .catch((e: unknown) => {
                const mensagem = e instanceof ApiError && e.status === 404
                    ? 'Não encontramos esta doação. Ela pode ter sido removida.'
                    : e instanceof ApiError ? e.message : 'Não foi possível carregar a doação.';
                if (ativo) setResultado({ id, doacao: null, erro: mensagem });
            });
        return () => { ativo = false; };
    }, [id]);

    const atual = resultado?.id === id ? resultado : null;

    return {
        doacao: atual?.doacao ?? null,
        carregando: !!id && !atual,
        erro: id ? (atual?.erro ?? null) : 'Não encontramos esta doação.',
    };
}

/** Detalhe da doação (`/doacoes/:id`). O botão de ação principal fica fixo no rodapé no celular. */
function DetalheDoacao() {
    const { id } = useParams();
    const { doacao, carregando, erro } = useDoacao(id);

    if (carregando) {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }
    if (erro || !doacao) return <AvisoPagina titulo='Algo deu errado' mensagem={erro ?? undefined} />;
    if (doacao.situacao === 'RASCUNHO') return <AvisoPagina titulo='Doação não encontrada' mensagem='Esta doação ainda não foi publicada.' />;

    const local = textoLocalizacao(doacao.localizacao);
    const disponivel = doacao.situacao === 'DISPONIVEL';

    return (
        <div className='mx-auto max-w-6xl pt-6 pb-44 lg:pb-16'>
            <nav aria-label='Você está em' className='mb-6 flex flex-wrap items-center gap-2 text-body text-muted'>
                <Link to='/' className='underline-offset-4 hover:underline'>Início</Link>
                <span aria-hidden>/</span>
                <span aria-current='page' className='min-w-0 truncate text-foreground'>{doacao.titulo}</span>
            </nav>

            <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]'>
                <article className='flex min-w-0 flex-col gap-6'>
                    <header className='flex flex-col gap-3'>
                        <div className='flex flex-wrap gap-2'>
                            {doacao.categoria && (
                                <span className='rounded-md bg-surface px-3 py-2 text-label ring-1 ring-border/15'>
                                    {doacao.categoria.nome}
                                </span>
                            )}
                            {doacao.tags.map((tag) => (
                                <span key={tag} className='rounded-md bg-background px-3 py-2 text-label'>
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <h1 className='text-title-2 leading-tight break-words md:text-title-1'>{doacao.titulo}</h1>
                        <div className='flex flex-wrap gap-x-5 gap-y-2 text-body text-muted'>
                            {local && (
                                <span className='inline-flex items-center gap-1.5'>
                                    <MapPin size={16} aria-hidden />
                                    {local}
                                </span>
                            )}
                            {doacao.publicadaEm && (
                                <span className='inline-flex items-center gap-1.5'>
                                    <Clock size={16} aria-hidden />
                                    Publicado {tempoDesde(doacao.publicadaEm)}
                                </span>
                            )}
                        </div>
                    </header>

                    {doacao.fotos.length > 0 && (
                        <figure className='overflow-hidden rounded-2xl border border-border/15 bg-border/5'>
                            <img
                                src={doacao.fotos[0].url}
                                alt={`Foto do item: ${doacao.titulo}`}
                                className='max-h-96 w-full object-contain'
                            />
                            {doacao.fotos.length > 1 && (
                                <ul className='flex gap-2 overflow-x-auto p-3' aria-label='Mais fotos'>
                                    {doacao.fotos.slice(1).map((foto, i) => (
                                        <li key={foto.id} className='shrink-0'>
                                            <img
                                                src={foto.url}
                                                alt={`Foto ${i + 2} do item`}
                                                className='h-20 w-20 rounded-lg object-cover'
                                            />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </figure>
                    )}

                    {doacao.descricao && (
                        <section className='flex flex-col gap-3 rounded-2xl border border-border/15 bg-surface p-5 md:p-7'>
                            <h2 className='text-section'>Sobre o item</h2>
                            <p className='text-body-l leading-relaxed break-words whitespace-pre-line'>{doacao.descricao}</p>
                        </section>
                    )}

                    {(doacao.condicao || doacao.formasEntrega.length > 0 || doacao.expiraEm) && (
                        <section className='flex flex-col gap-4 rounded-2xl border border-border/15 bg-surface p-5 md:p-7'>
                            <h2 className='text-section'>Condição e entrega</h2>
                            <dl className='flex flex-col divide-y divide-border/10'>
                                {doacao.condicao && (
                                    <div className='flex flex-col gap-1 py-3 first:pt-0 last:pb-0'>
                                        <dt className='flex items-center gap-2 text-subtitle-s'>
                                            <Star size={16} aria-hidden />
                                            Condição
                                        </dt>
                                        <dd className='text-body-l text-muted'>{rotuloCondicao(doacao.condicao)}</dd>
                                    </div>
                                )}
                                {doacao.formasEntrega.map((forma) => (
                                    <div key={forma} className='flex flex-col gap-1 py-3 first:pt-0 last:pb-0'>
                                        <dt className='text-subtitle-s'>Entrega</dt>
                                        <dd className='text-body-l text-muted'>{rotuloFormaEntrega(forma)}</dd>
                                    </div>
                                ))}
                                {doacao.expiraEm && (
                                    <div className='flex flex-col gap-1 py-3 first:pt-0 last:pb-0'>
                                        <dt className='flex items-center gap-2 text-subtitle-s'>
                                            <Clock size={16} aria-hidden />
                                            Disponível até
                                        </dt>
                                        <dd className='text-body-l text-muted'>{tempoDesde(doacao.expiraEm)}</dd>
                                    </div>
                                )}
                            </dl>
                        </section>
                    )}

                    {local && (
                        <section className='flex flex-col gap-2 rounded-2xl border border-border/15 bg-surface p-5 md:p-7'>
                            <h2 className='text-section'>Localização</h2>
                            <p className='text-body-l leading-snug text-muted'>
                                {local}. A localização exata não é exibida: vocês combinam o local da entrega pela conversa.
                            </p>
                        </section>
                    )}
                </article>

                <aside className='flex flex-col gap-4 lg:sticky lg:top-6'>
                    {/* No celular, as ações ficam fixas no rodapé da tela (F12). */}
                    <section
                        aria-label='Ações da doação'
                        className='fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-border/15 bg-surface px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:static lg:gap-4 lg:rounded-2xl lg:border lg:p-6'
                    >
                        {disponivel ? (
                            <>
                                <h2 className='hidden text-subtitle lg:block'>Quer este item?</h2>
                                <Button
                                    disabled
                                    aria-describedby='aviso-bate-papo-doacao'
                                    icon={<MessageCircle size={18} aria-hidden />}
                                    className='w-full'
                                >
                                    Pedir item
                                </Button>
                                <p id='aviso-bate-papo-doacao' className='text-center text-caption leading-snug text-muted lg:text-left'>
                                    Em breve você vai poder conversar com o doador, sem expor seus contatos.
                                </p>
                            </>
                        ) : (
                            <p className='text-body-l leading-snug'>
                                {doacao.situacao === 'EXPIRADA'
                                    ? 'Esta doação expirou e não está mais disponível.'
                                    : 'Esta doação não está mais disponível.'}
                            </p>
                        )}
                    </section>

                    <InfoBanner title='Dicas de segurança' icon={<ShieldCheck size={18} />}>
                        Combinem a entrega em um lugar público e movimentado. Não compartilhe seu endereço.
                    </InfoBanner>
                </aside>
            </div>
        </div>
    );
}

export default DetalheDoacao;
