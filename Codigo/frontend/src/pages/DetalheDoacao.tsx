import clsx from 'clsx';
import { Clock, Gift, LoaderCircle, MapPin, ShieldCheck, Star, Truck } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { useEffect, useState } from 'react';

import InfoBanner from '@/components/InfoBanner';
import RotuloNumerado from '@/components/RotuloNumerado';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import BotaoCompartilhar from '@/features/compartilhar/BotaoCompartilhar';
import CardDoador from '@/features/doacao/CardDoador';
import MaisPerto from '@/features/doacao/MaisPerto';
import AcoesDoacao from '@/features/reserva/AcoesDoacao';
import PedidosRecebidos from '@/features/reserva/PedidosRecebidos';
import StatusDoacao from '@/features/reserva/StatusDoacao';
import AvisoPagina from '@/features/solicitacao/AvisoPagina';
import { tempoDesde, textoLocalizacao } from '@/features/solicitacao/formatos';
import { ApiError } from '@/services/api';
import { buscarDoacao } from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';
import { formatarData } from '@/utils/datas';
import { rotuloCondicao, rotuloFormaEntrega } from '@/types/doacao';

function useDoacao(id: string | undefined) {
    type Resultado = { id: string; doacao: Doacao | null; erro: string | null };
    const [resultado, setResultado] = useState<Resultado | null>(null);
    const [versao, setVersao] = useState(0);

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
    }, [id, versao]);

    const atual = resultado?.id === id ? resultado : null;

    return {
        doacao: atual?.doacao ?? null,
        carregando: !!id && !atual,
        erro: id ? (atual?.erro ?? null) : 'Não encontramos esta doação.',
        recarregar: () => setVersao((v) => v + 1),
    };
}

function DetalheDoacao() {
    const { id } = useParams();
    const { doacao, carregando, erro, recarregar } = useDoacao(id);
    const logado = useAutenticacao().situacao === 'logado';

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

    return (
        <div className='mx-auto max-w-6xl pt-4 pb-44 lg:pt-8 lg:pb-16'>
            <div className='mb-6 flex items-center justify-between gap-4'>
                <nav aria-label='Você está em' className='flex min-w-0 flex-wrap items-center gap-2 text-label text-muted'>
                    <Link to='/' className='underline-offset-4 hover:text-foreground hover:underline'>Início</Link>
                    <span aria-hidden>›</span>
                    <span aria-current='page' className='min-w-0 truncate text-foreground'>{doacao.titulo}</span>
                </nav>
                <BotaoCompartilhar item={{ tipo: 'doacao', id: doacao.id, titulo: doacao.titulo ?? 'Doação', localizacao: doacao.localizacao }} />
            </div>

            <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-12'>
                <div className='flex flex-col gap-3 lg:col-start-1 lg:row-start-1'>
                    {doacao.fotos.length > 0 ? (
                        <>
                            <figure className='overflow-hidden rounded-[2rem] bg-sage-soft'>
                                <img
                                    src={doacao.fotos[0].url}
                                    alt={`Foto do item: ${doacao.titulo}`}
                                    className='aspect-[4/3] w-full object-cover'
                                />
                            </figure>
                            {doacao.fotos.length > 1 && (
                                <ul className='flex gap-3 overflow-x-auto' aria-label='Mais fotos'>
                                    {doacao.fotos.slice(1).map((foto, i) => (
                                        <li key={foto.id} className='shrink-0'>
                                            <img
                                                src={foto.url}
                                                alt={`Foto ${i + 2} do item`}
                                                className='size-24 rounded-2xl object-cover'
                                            />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    ) : (
                        <div aria-hidden className='grid aspect-[4/3] place-items-center rounded-[2rem] bg-sage-soft text-sage'>
                            <Gift size={96} strokeWidth={1.5} />
                        </div>
                    )}
                </div>

                <aside className='flex flex-col gap-5 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1'>
                    <header className='flex flex-col gap-3'>
                        <div className='flex flex-wrap items-center gap-2'>
                            <StatusDoacao situacao={doacao.situacao} />
                            {doacao.categoria && (
                                <span className='text-eyebrow text-muted'>{doacao.categoria.nome}</span>
                            )}
                        </div>
                        <h1 className='text-title-1 font-semibold break-words md:text-[2.5rem]'>{doacao.titulo}</h1>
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
                        {doacao.tags.length > 0 && (
                            <ul className='flex flex-wrap gap-1.5' aria-label='Etiquetas'>
                                {doacao.tags.map((tag) => (
                                    <li key={tag} className='rounded-full bg-surface-soft px-3 py-1 text-caption-medium'>{tag}</li>
                                ))}
                            </ul>
                        )}
                    </header>

                    {/* Logo abaixo do título: no notebook do teste de usabilidade, o botão ficava fora da tela. */}
                    <section
                        aria-label='Ações da doação'
                        className={clsx(
                            'fixed inset-x-0 z-10 flex flex-col gap-2 border-t border-line bg-surface px-4 pt-3 lg:static lg:gap-3 lg:rounded-painel lg:border-0 lg:p-6 lg:shadow-card',
                            logado
                                ? 'bottom-[calc(3.9rem+env(safe-area-inset-bottom))] pb-3'
                                : 'bottom-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]',
                        )}
                    >
                        <AcoesDoacao doacao={doacao} aoPedir={recarregar} />
                    </section>

                    {doacao.doadorNome && !doacao.souDoador && <CardDoador nome={doacao.doadorNome} verificado={doacao.doadorVerificado} />}

                    {(doacao.condicao || doacao.formasEntrega.length > 0 || doacao.expiraEm) && (
                        <section aria-labelledby='titulo-condicao' className='flex flex-col gap-3'>
                            <h2 id='titulo-condicao' className='sr-only'>Condição e entrega</h2>
                            <dl className='grid grid-cols-2 gap-3'>
                                {doacao.condicao && (
                                    <div className='flex flex-col gap-1.5 rounded-card bg-surface p-4'>
                                        <Star size={18} className='text-accent' aria-hidden />
                                        <dt className='text-eyebrow text-muted'>Condição</dt>
                                        <dd className='text-label'>{rotuloCondicao(doacao.condicao)}</dd>
                                    </div>
                                )}
                                {doacao.expiraEm && (
                                    <div className='flex flex-col gap-1.5 rounded-card bg-surface p-4'>
                                        <Clock size={18} className='text-accent' aria-hidden />
                                        <dt className='text-eyebrow text-muted'>Disponível até</dt>
                                        <dd className='text-label'>{formatarData(doacao.expiraEm)}</dd>
                                    </div>
                                )}
                                {doacao.formasEntrega.length > 0 && (
                                    <div className='col-span-2 flex flex-col gap-1.5 rounded-card bg-surface p-4'>
                                        <Truck size={18} className='text-accent' aria-hidden />
                                        <dt className='text-eyebrow text-muted'>Entrega</dt>
                                        {doacao.formasEntrega.map((forma) => (
                                            <dd key={forma} className='text-label'>{rotuloFormaEntrega(forma)}</dd>
                                        ))}
                                    </div>
                                )}
                            </dl>
                        </section>
                    )}

                    <InfoBanner tone='safe' title='Dicas de segurança' icon={<ShieldCheck size={18} className='text-sage' />}>
                        Combinem a entrega em um lugar público e movimentado. Não compartilhe seu endereço.
                    </InfoBanner>
                </aside>

                <article className='flex min-w-0 flex-col gap-8 lg:col-start-1'>
                    {doacao.souDoador && <PedidosRecebidos doacaoId={doacao.id} />}

                    {doacao.descricao && (
                        <section className='flex flex-col gap-3'>
                            <RotuloNumerado numero='01' traco>Sobre o item</RotuloNumerado>
                            <h2 className='sr-only'>Sobre o item</h2>
                            <p className='text-body-l break-words whitespace-pre-line text-muted md:text-subtitle-l md:font-normal'>{doacao.descricao}</p>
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
            </div>

            <MaisPerto atualId={doacao.id} />
        </div>
    );
}

export default DetalheDoacao;
