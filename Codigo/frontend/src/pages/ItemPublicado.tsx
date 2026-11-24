import { CalendarCheck, Check, Inbox, LoaderCircle, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import BlocoIcone from '@/components/BlocoIcone';
import { buttonClasses } from '@/components/Button/buttonStyles';
import ItemCard from '@/components/ItemCard';
import RotuloNumerado from '@/components/RotuloNumerado';
import BotaoCompartilhar from '@/features/compartilhar/BotaoCompartilhar';
import { ApiError } from '@/services/api';
import { buscarDoacao } from '@/services/doacoes';
import { rotuloCondicao, rotuloFormaEntrega, type Doacao } from '@/types/doacao';
import { formatarData } from '@/utils/datas';

const PROXIMOS_PASSOS = [
    { icone: Inbox, texto: 'Quem precisar demonstra interesse pelo anúncio' },
    { icone: MessageCircle, texto: 'Você conversa com os interessados e escolhe quem recebe' },
    { icone: CalendarCheck, texto: 'Vocês combinam o dia e o lugar da entrega' },
];

type Carregamento =
    | { situacao: 'carregando' }
    | { situacao: 'pronto'; doacao: Doacao }
    | { situacao: 'erro'; mensagem: string };

function ItemPublicado() {
    const { id = '' } = useParams();
    const [carregamento, setCarregamento] = useState<Carregamento>({ situacao: 'carregando' });

    useEffect(() => {
        let ativo = true;
        buscarDoacao(id)
            .then((doacao) => ativo && setCarregamento({ situacao: 'pronto', doacao }))
            .catch((erro: unknown) => {
                const mensagem = erro instanceof ApiError ? erro.message : 'Não conseguimos carregar o item.';
                if (ativo) setCarregamento({ situacao: 'erro', mensagem });
            });
        return () => {
            ativo = false;
        };
    }, [id]);

    if (carregamento.situacao === 'carregando') {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }

    if (carregamento.situacao === 'erro') {
        return (
            <section role='alert' className='mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center'>
                <h1 className='text-title-3 leading-tight'>Algo deu errado</h1>
                <p className='text-body-l leading-snug text-muted'>{carregamento.mensagem}</p>
                <Link to='/adicionar' className={buttonClasses('primary')}>Voltar para Adicionar</Link>
            </section>
        );
    }

    const { doacao } = carregamento;
    if (doacao.situacao === 'RASCUNHO') {
        return <Navigate to={`/adicionar/item/${doacao.id}`} replace />;
    }

    const chips = [
        doacao.categoria?.nome,
        rotuloCondicao(doacao.condicao),
        doacao.formasEntrega[0] && rotuloFormaEntrega(doacao.formasEntrega[0]),
    ].filter((chip): chip is string => Boolean(chip));

    return (
        <div className='mx-auto flex max-w-5xl flex-col items-center gap-10 py-10 md:py-16'>
            <header className='flex flex-col items-center gap-4 text-center'>
                <span className='mb-2 grid size-32 place-items-center rounded-full bg-sage-soft md:size-40' aria-hidden>
                    <span className='grid size-22 place-items-center rounded-full bg-sage text-surface md:size-26'>
                        <Check size={44} strokeWidth={2.5} />
                    </span>
                </span>
                <RotuloNumerado>Doação publicada</RotuloNumerado>
                <h1 className='font-display text-title-1 font-light text-balance md:text-[3.5rem] md:leading-tight'>
                    {doacao.titulo ?? 'Sua doação'} já está <strong className='font-extrabold'>no ar!</strong>
                </h1>
                <p className='max-w-xl text-body-l text-muted md:text-subtitle-l md:font-normal'>
                    Ela já aparece para pessoas próximas
                    {doacao.expiraEm && <> e fica disponível até <strong className='text-foreground'>{formatarData(doacao.expiraEm)}</strong></>}.
                    {' '}Perto do fim do prazo, você vai poder estender o anúncio.
                </p>
            </header>

            <div className='mx-auto grid w-full max-w-sm gap-6 md:max-w-[56rem] md:grid-cols-2 md:items-center'>
                <section aria-label='Prévia do anúncio'>
                    <ItemCard
                        title={doacao.titulo ?? undefined}
                        description={doacao.descricao ?? undefined}
                        photoUrl={doacao.fotos[0]?.url}
                        chips={chips}
                        location={doacao.localizacao?.bairro ?? undefined}
                    />
                </section>

                <section aria-labelledby='proximos-passos' className='flex flex-col gap-5 rounded-painel bg-surface p-6 shadow-card'>
                    <h2 id='proximos-passos' className='text-eyebrow text-accent'>E agora?</h2>
                    <ul className='flex flex-col gap-4'>
                        {PROXIMOS_PASSOS.map(({ icone: Icone, texto }) => (
                            <li key={texto} className='flex items-center gap-3 text-body-l'>
                                <BlocoIcone tom='neutro' tamanho='sm'><Icone size={18} /></BlocoIcone>
                                {texto}
                            </li>
                        ))}
                    </ul>
                    <div className='flex flex-col gap-3 sm:flex-row sm:flex-wrap'>
                        <Link to={`/doacoes/${doacao.id}`} className={buttonClasses('primary')}>Ver minha doação</Link>
                        <BotaoCompartilhar
                            item={{ tipo: 'doacao', id: doacao.id, titulo: doacao.titulo ?? 'Doação', localizacao: doacao.localizacao }}
                            variante='botao'
                        />
                    </div>
                </section>
            </div>
        </div>
    );
}

export default ItemPublicado;
