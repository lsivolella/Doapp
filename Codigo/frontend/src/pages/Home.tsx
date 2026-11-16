import { ArrowRight, Gift, HandHelping, LoaderCircle, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import RotuloNumerado from '@/components/RotuloNumerado';

import ConviteVisitante from '@/features/autenticacao/ConviteVisitante';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import SolicitacaoCard from '@/features/solicitacao/SolicitacaoCard';
import { useCategorias } from '@/hooks/useCategorias';
import { useDoacoes } from '@/hooks/useDoacoes';
import { useSolicitacoes } from '@/hooks/useSolicitacoes';
import ItemCard from '@/components/ItemCard';
import { rotuloCondicao } from '@/types/doacao';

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
        <p role='alert' className='rounded-card bg-danger-soft p-4 text-body text-danger'>
            {mensagem}
        </p>
    );
}

function SaudacaoLogado({ nome, bairro }: { nome?: string; bairro?: string }) {
    const { categorias } = useCategorias();

    return (
        <section aria-label='Boas-vindas' className='flex flex-col gap-6 pt-4 md:pt-10'>
            <p className='flex items-center gap-2 text-eyebrow text-muted'>
                <MapPin size={16} className='text-accent' aria-hidden />
                {nome ? `Olá, ${nome}` : 'Olá'}{bairro ? ` · ${bairro}` : ''}
            </p>
            <h1 className='max-w-3xl text-title-1 md:text-[3.5rem] md:leading-[1.05]'>
                O que você quer <strong>doar</strong> hoje?
            </h1>
            {categorias.length > 0 && (
                <nav aria-label='Categorias'>
                    <ul className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0'>
                        {categorias.slice(0, 8).map((categoria) => (
                            <li key={categoria.id} className='shrink-0'>
                                <Link
                                    to={`/buscar?${new URLSearchParams({ q: categoria.nome })}`}
                                    className='inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-label transition-colors hover:border-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                                >
                                    {categoria.nome}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
            <div className='flex flex-col gap-3 sm:flex-row'>
                <Link to='/adicionar/item' className={buttonClasses('primary')}>
                    <Gift size={20} aria-hidden />
                    Doar um item
                </Link>
                <Link to='/adicionar/pedido' className={buttonClasses('outline')}>
                    <HandHelping size={20} aria-hidden />
                    Pedir ajuda
                </Link>
            </div>
        </section>
    );
}

interface CabecalhoSecaoProps {
    id: string;
    numero: string;
    rotulo: string;
    children: ReactNode;
}

function CabecalhoSecao({ id, numero, rotulo, children }: CabecalhoSecaoProps) {
    return (
        <div className='mb-6 flex items-end justify-between gap-4'>
            <div className='flex flex-col gap-2'>
                <RotuloNumerado numero={numero} traco>{rotulo}</RotuloNumerado>
                <h2 id={id} className='text-title-2 font-light md:text-[2.5rem] md:leading-tight'>{children}</h2>
            </div>
            <Link to='/buscar' className='flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-label hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent'>
                Ver tudo
                <ArrowRight size={18} aria-hidden />
            </Link>
        </div>
    );
}

const PASSOS = [
    { titulo: 'Publique em minutos', texto: 'Tire fotos do que não usa mais ou conte do que precisa. Sem formulário longo.', icone: Gift, tom: 'bg-accent-soft text-accent' },
    { titulo: 'Converse com segurança', texto: 'Combine tudo pelo bate-papo do Doapp, sem expor telefone ou endereço.', icone: HandHelping, tom: 'bg-sage-soft text-sage' },
    { titulo: 'Entregue perto de você', texto: 'Retire no bairro, num ponto de encontro ou leve até a pessoa. Doação é sempre gratuita.', icone: MapPin, tom: 'bg-navy-soft text-navy' },
];

function ComoFunciona() {
    return (
        <section aria-labelledby='titulo-como-funciona' className='flex flex-col gap-8'>
            <div className='flex flex-col gap-2'>
                <RotuloNumerado numero='03' traco>Como funciona</RotuloNumerado>
                <h2 id='titulo-como-funciona' className='text-title-2 font-light md:text-[2.5rem] md:leading-tight'>
                    Doar é <strong className='font-extrabold'>simples e seguro</strong>
                </h2>
            </div>
            <ol className='grid gap-4 md:grid-cols-3'>
                {PASSOS.map(({ titulo, texto, icone: Icone, tom }, indice) => (
                    <li key={titulo} className='flex flex-col gap-4 rounded-painel bg-surface p-6 shadow-card'>
                        <div className='flex items-center justify-between'>
                            <span aria-hidden className={`grid size-12 place-items-center rounded-2xl ${tom}`}><Icone size={22} /></span>
                            <span aria-hidden className='font-display text-title-1 text-faint'>{String(indice + 1).padStart(2, '0')}</span>
                        </div>
                        <h3 className='text-title-3'>{titulo}</h3>
                        <p className='text-body-l text-muted'>{texto}</p>
                    </li>
                ))}
            </ol>
            <div className='flex flex-col items-start gap-6 rounded-[2.5rem] bg-accent p-8 md:flex-row md:items-center md:justify-between md:p-14'>
                <p className='max-w-2xl font-display text-title-2 font-light md:text-[2.75rem] md:leading-tight'>
                    Tem algo parado em casa? <strong className='font-extrabold'>Alguém perto precisa.</strong>
                </p>
                <Link to='/criar-conta' className={buttonClasses('dark', 'shrink-0')}>Começar agora</Link>
            </div>
        </section>
    );
}

function Home() {
    const { situacao, usuario } = useAutenticacao();
    const { doacoes, carregando: carregandoDoacoes, erro: erroDoacoes } = useDoacoes(8);
    const { solicitacoes, carregando: carregandoSolicitacoes, erro: erroSolicitacoes } = useSolicitacoes(8);

    return (
        <div className='flex flex-col gap-16 pb-6'>
            {situacao === 'visitante'
                ? <ConviteVisitante />
                : situacao === 'logado' && <SaudacaoLogado nome={usuario?.nome.split(' ')[0]} bairro={usuario?.localizacao?.bairro} />}

            <section aria-labelledby='titulo-pedidos'>
                <CabecalhoSecao id='titulo-pedidos' numero='01' rotulo='Precisam de ajuda'>
                    Pedidos <strong className='font-extrabold'>recentes</strong>
                </CabecalhoSecao>

                {carregandoSolicitacoes && <CarregandoSecao />}
                {erroSolicitacoes && <ErroSecao mensagem={erroSolicitacoes} />}

                {!carregandoSolicitacoes && !erroSolicitacoes && solicitacoes.length === 0 && (
                    <p className='py-8 text-body text-muted'>Nenhum pedido por aqui ainda.</p>
                )}

                {!carregandoSolicitacoes && !erroSolicitacoes && solicitacoes.length > 0 && (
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
                )}
            </section>

            <section aria-labelledby='titulo-doacoes'>
                <CabecalhoSecao id='titulo-doacoes' numero='02' rotulo='Perto de você'>
                    Doações <strong className='font-extrabold'>disponíveis</strong>
                </CabecalhoSecao>

                {carregandoDoacoes && <CarregandoSecao />}
                {erroDoacoes && <ErroSecao mensagem={erroDoacoes} />}

                {!carregandoDoacoes && !erroDoacoes && doacoes.length === 0 && (
                    <p className='py-8 text-body text-muted'>Nenhuma doação disponível no momento.</p>
                )}

                {!carregandoDoacoes && !erroDoacoes && doacoes.length > 0 && (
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
                )}
            </section>

            {situacao === 'visitante' && <ComoFunciona />}
        </div>
    );
}

export default Home;
