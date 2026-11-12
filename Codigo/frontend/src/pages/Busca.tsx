import { LoaderCircle, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';

import ItemCard from '@/components/ItemCard';
import RotuloNumerado from '@/components/RotuloNumerado';
import SolicitacaoCard from '@/features/solicitacao/SolicitacaoCard';
import { useBusca } from '@/hooks/useBusca';
import { rotuloCondicao } from '@/types/doacao';

function Carregando() {
    return (
        <p role='status' className='flex items-center gap-2 py-10 text-body text-muted'>
            <LoaderCircle size={18} className='animate-spin' aria-hidden />
            Buscando…
        </p>
    );
}

function Busca() {
    const [parametros] = useSearchParams();
    const termo = parametros.get('q')?.trim() ?? '';

    const { doacoes, solicitacoes, carregando, erro } = useBusca(termo);

    const doacoesEncontradas = termo ? doacoes : [];
    const solicitacoesEncontradas = termo ? solicitacoes : [];
    const total = doacoesEncontradas.length + solicitacoesEncontradas.length;
    const semResultado = !carregando && !erro && termo !== '' && total === 0;

    return (
        <div className='flex flex-col gap-10 py-8'>
            <header className='flex flex-col gap-3'>
                <RotuloNumerado>Explorar</RotuloNumerado>
                <h1 className='text-title-1 font-semibold break-words md:text-[2.75rem]'>
                    {termo ? <>Resultados para “{termo}”</> : 'Pesquisar'}
                </h1>
                {!termo && (
                    <p className='max-w-lg text-body-l text-muted'>
                        Digite no campo de busca do topo para encontrar doações e pedidos.
                    </p>
                )}
            </header>

            {carregando && termo !== '' && <Carregando />}

            {erro && (
                <p role='alert' className='rounded-card bg-danger-soft p-4 text-body text-danger'>
                    {erro}
                </p>
            )}

            {semResultado && (
                <div className='flex flex-col items-center gap-4 py-10 text-center'>
                    <span aria-hidden className='grid size-20 place-items-center rounded-[1.75rem] bg-highlight-soft text-highlight'>
                        <Search size={32} />
                    </span>
                    <p className='max-w-md text-body-l text-muted'>
                        Nada encontrado para “{termo}”. Tente outras palavras ou veja o que há de mais recente.
                    </p>
                    <Link to='/' className='text-label text-accent underline-offset-4 hover:underline'>
                        Ver doações e pedidos recentes
                    </Link>
                </div>
            )}

            {solicitacoesEncontradas.length > 0 && (
                <section aria-labelledby='busca-pedidos'>
                    <h2 id='busca-pedidos' className='mb-6 text-title-2 font-light'>
                        Pedidos <strong className='font-extrabold'>({solicitacoesEncontradas.length})</strong>
                    </h2>
                    <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                        {solicitacoesEncontradas.map((solicitacao) => (
                            <li key={solicitacao.id}>
                                <Link to={`/pedidos/${solicitacao.id}`} className='block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'>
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

            {doacoesEncontradas.length > 0 && (
                <section aria-labelledby='busca-doacoes'>
                    <h2 id='busca-doacoes' className='mb-6 text-title-2 font-light'>
                        Doações <strong className='font-extrabold'>({doacoesEncontradas.length})</strong>
                    </h2>
                    <ul className='grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                        {doacoesEncontradas.map((doacao) => (
                            <li key={doacao.id}>
                                <Link to={`/doacoes/${doacao.id}`} className='block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'>
                                    <ItemCard
                                        title={doacao.titulo ?? undefined}
                                        description={doacao.descricao ?? undefined}
                                        photoUrl={doacao.fotos[0]?.url}
                                        status={doacao.situacao === 'RESERVADA' ? 'Reservada' : undefined}
                                        chips={[
                                            doacao.categoria?.nome,
                                            rotuloCondicao(doacao.condicao),
                                        ].filter(Boolean) as string[]}
                                        location={[doacao.localizacao?.bairro, doacao.localizacao?.cidade].filter(Boolean).join(', ') || undefined}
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

export default Busca;
