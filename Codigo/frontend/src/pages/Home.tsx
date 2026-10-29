import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router';

import ConviteVisitante from '@/features/autenticacao/ConviteVisitante';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import SolicitacaoCard from '@/features/solicitacao/SolicitacaoCard';
import { useDoacoes } from '@/hooks/useDoacoes';
import { useSolicitacoes } from '@/hooks/useSolicitacoes';
import ItemCard from '@/components/ItemCard';

function CarregandoSecao() {
    return (
        <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
            <LoaderCircle size={18} className='animate-spin' aria-hidden />
            Carregando…
        </p>
    );
}

function ErroSecao({ mensagem }: { mensagem: string }) {
    return (
        <p role='alert' className='rounded-xl bg-danger/10 p-4 text-body text-danger'>
            {mensagem}
        </p>
    );
}

function Home() {
    const { situacao } = useAutenticacao();
    const { doacoes, carregando: carregandoDoacoes, erro: erroDoacoes } = useDoacoes(8);
    const { solicitacoes, carregando: carregandoSolicitacoes, erro: erroSolicitacoes } = useSolicitacoes(8);

    return (
        <div className='flex flex-col gap-10'>
            <div className='relative largura-total -mt-5'>
                <div aria-hidden className='h-48 bg-border/10 md:h-75' />
                {situacao === 'visitante' && (
                    <div className='container-pagina pt-6 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:-top-11 lg:pt-0'>
                        <div className='lg:pointer-events-auto lg:relative lg:z-40 lg:ml-auto lg:flex lg:min-h-97 lg:w-75'>
                            <ConviteVisitante />
                        </div>
                    </div>
                )}
            </div>

            <section aria-labelledby='titulo-pedidos'>
                <div className='mb-4 flex items-center justify-between gap-4'>
                    <h2 id='titulo-pedidos' className='text-section'>Pedidos recentes</h2>
                </div>

                {carregandoSolicitacoes && <CarregandoSecao />}
                {erroSolicitacoes && <ErroSecao mensagem={erroSolicitacoes} />}

                {!carregandoSolicitacoes && !erroSolicitacoes && solicitacoes.length === 0 && (
                    <p className='py-8 text-body text-muted'>Nenhum pedido por aqui ainda.</p>
                )}

                {!carregandoSolicitacoes && !erroSolicitacoes && solicitacoes.length > 0 && (
                    <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                        {solicitacoes.map((solicitacao) => (
                            <li key={solicitacao.id}>
                                <Link to={`/pedidos/${solicitacao.id}`} className='block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'>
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
                )}
            </section>

            <section aria-labelledby='titulo-doacoes'>
                <div className='mb-4 flex items-center justify-between gap-4'>
                    <h2 id='titulo-doacoes' className='text-section'>Doações disponíveis</h2>
                </div>

                {carregandoDoacoes && <CarregandoSecao />}
                {erroDoacoes && <ErroSecao mensagem={erroDoacoes} />}

                {!carregandoDoacoes && !erroDoacoes && doacoes.length === 0 && (
                    <p className='py-8 text-body text-muted'>Nenhuma doação disponível no momento.</p>
                )}

                {!carregandoDoacoes && !erroDoacoes && doacoes.length > 0 && (
                    <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                        {doacoes.map((doacao) => (
                            <li key={doacao.id}>
                                <Link to={`/doacoes/${doacao.id}`} className='block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'>
                                    <ItemCard
                                        title={doacao.titulo ?? undefined}
                                        description={doacao.descricao ?? undefined}
                                        photoUrl={doacao.fotos[0]?.url}
                                        chips={[
                                            doacao.categoria?.nome,
                                            doacao.condicao ? rotuloCondicao(doacao.condicao) : undefined,
                                        ].filter(Boolean) as string[]}
                                        location={[doacao.localizacao?.bairro, doacao.localizacao?.cidade].filter(Boolean).join(', ') || undefined}
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

function rotuloCondicao(condicao: string) {
    const rotulos: Record<string, string> = {
        NOVO: 'Novo',
        EXCELENTE: 'Excelente',
        BOM: 'Bom',
        USADO: 'Usado',
    };
    return rotulos[condicao] ?? condicao;
}

export default Home;
