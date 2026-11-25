import { LoaderCircle, Search, SlidersHorizontal } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import ChipGroup from '@/components/ChipGroup';
import TextField from '@/components/Field/TextField';
import ItemCard from '@/components/ItemCard';
import RotuloNumerado from '@/components/RotuloNumerado';
import { sugerirCategoria } from '@/features/categoria/exemplos';
import SolicitacaoCard from '@/features/solicitacao/SolicitacaoCard';
import { useBusca } from '@/hooks/useBusca';
import { useCategorias } from '@/hooks/useCategorias';
import { rotuloCondicao } from '@/types/doacao';
import { URGENCIAS, type Urgencia } from '@/types/solicitacao';

const URGENCIAS_VALIDAS = new Set<string>(URGENCIAS.map((u) => u.valor));

function Carregando() {
    return (
        <p role='status' className='flex items-center gap-2 py-10 text-body text-muted'>
            <LoaderCircle size={18} className='animate-spin' aria-hidden />
            Buscando…
        </p>
    );
}

function Busca() {
    const [parametros, definirParametros] = useSearchParams();
    const { categorias } = useCategorias();

    const termo = parametros.get('q')?.trim() ?? '';
    const categoriaId = parametros.get('categoria') ?? '';
    const cidade = parametros.get('cidade') ?? '';
    const urgenciaParam = parametros.get('urgencia') ?? '';
    const urgencia: Urgencia | null = URGENCIAS_VALIDAS.has(urgenciaParam) ? (urgenciaParam as Urgencia) : null;

    const { doacoes, solicitacoes, carregando, erro } = useBusca({ termo, categoriaId, cidade, urgencia });

    const temAlgumFiltro = Boolean(termo || categoriaId || cidade || urgencia);

    function atualizar(chave: string, valor: string) {
        const proximos = new URLSearchParams(parametros);
        if (valor) {
            proximos.set(chave, valor);
        } else {
            proximos.delete(chave);
        }
        definirParametros(proximos, { replace: true });
    }

    const total = doacoes.length + solicitacoes.length;
    const semResultado = !carregando && !erro && temAlgumFiltro && total === 0;
    // Sem resultado para o termo, oferece a categoria provável em vez de uma tela vazia (#32).
    const categoriaProvavel = semResultado && termo && !categoriaId ? sugerirCategoria(termo, categorias) : undefined;

    return (
        <div className='flex flex-col gap-8 py-8'>
            <header className='flex flex-col gap-3'>
                <RotuloNumerado>Explorar</RotuloNumerado>
                <h1 className='text-title-1 font-semibold break-words md:text-[2.75rem]'>
                    {termo ? <>Resultados para “{termo}”</> : 'Pesquisar'}
                </h1>
            </header>

            <section aria-labelledby='titulo-filtros' className='flex flex-col gap-5 rounded-card bg-surface p-5 shadow-card'>
                <h2 id='titulo-filtros' className='flex items-center gap-2 text-title-3'>
                    <SlidersHorizontal size={18} className='text-accent' aria-hidden />
                    Filtros
                </h2>

                {categorias.length > 0 && (
                    <ChipGroup
                        legend='Categoria'
                        name='categoria'
                        value={categoriaId}
                        onChange={(valor) => atualizar('categoria', valor === categoriaId ? '' : valor)}
                        options={categorias.map((categoria) => ({ value: categoria.id, label: categoria.nome }))}
                    />
                )}

                <div className='max-w-sm'>
                    <TextField
                        label='Cidade'
                        optional
                        value={cidade}
                        onChange={(evento) => atualizar('cidade', evento.target.value)}
                        placeholder='Ex.: Belo Horizonte'
                        maxLength={80}
                    />
                </div>

                <ChipGroup
                    legend='Urgência do pedido'
                    hint='Vale apenas para os pedidos.'
                    name='urgencia'
                    value={urgencia ?? ''}
                    onChange={(valor) => atualizar('urgencia', valor === urgencia ? '' : valor)}
                    options={URGENCIAS.map((u) => ({ value: u.valor, label: u.rotulo }))}
                />

                {temAlgumFiltro && (
                    <div>
                        <button
                            type='button'
                            onClick={() => definirParametros(new URLSearchParams(), { replace: true })}
                            className='text-label text-accent underline-offset-4 hover:underline'
                        >
                            Limpar filtros
                        </button>
                    </div>
                )}
            </section>

            {carregando && <Carregando />}

            {erro && (
                <p role='alert' className='rounded-card bg-danger-soft p-4 text-body text-danger'>
                    {erro}
                </p>
            )}

            {!temAlgumFiltro && !carregando && (
                <p className='max-w-lg text-body-l text-muted'>
                    Digite no campo de busca do topo ou use os filtros para encontrar doações e pedidos.
                </p>
            )}

            {semResultado && (
                <div className='flex flex-col items-center gap-4 py-10 text-center'>
                    <span aria-hidden className='grid size-20 place-items-center rounded-[1.75rem] bg-highlight-soft text-highlight'>
                        <Search size={32} />
                    </span>
                    <p className='max-w-md text-body-l text-muted'>
                        Nada encontrado com esses filtros. Tente outras palavras ou ajuste os filtros.
                    </p>
                    {categoriaProvavel && (
                        <button
                            type='button'
                            onClick={() => definirParametros(new URLSearchParams({ categoria: categoriaProvavel.id }), { replace: true })}
                            className={buttonClasses('primary')}
                        >
                            Ver tudo em {categoriaProvavel.nome}
                        </button>
                    )}
                    <Link to='/' className='text-label text-accent underline-offset-4 hover:underline'>
                        Ver doações e pedidos recentes
                    </Link>
                </div>
            )}

            {solicitacoes.length > 0 && (
                <section aria-labelledby='busca-pedidos'>
                    <h2 id='busca-pedidos' className='mb-6 text-title-2 font-light'>
                        Pedidos <strong className='font-extrabold'>({solicitacoes.length})</strong>
                    </h2>
                    <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                        {solicitacoes.map((solicitacao) => (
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

            {doacoes.length > 0 && (
                <section aria-labelledby='busca-doacoes'>
                    <h2 id='busca-doacoes' className='mb-6 text-title-2 font-light'>
                        Doações <strong className='font-extrabold'>({doacoes.length})</strong>
                    </h2>
                    <ul className='grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                        {doacoes.map((doacao) => (
                            <li key={doacao.id}>
                                <Link to={`/doacoes/${doacao.id}`} className='block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'>
                                    <ItemCard
                                        title={doacao.titulo ?? undefined}
                                        description={doacao.descricao ?? undefined}
                                        photoUrl={doacao.fotos[0]?.url}
                                        status={doacao.situacao === 'RESERVADA' ? 'Reservada' : undefined}
                                        verified={doacao.doadorVerificado}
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
