import clsx from 'clsx';
import { Heart, LoaderCircle, MessageCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import { momentoNaLista } from '@/features/bate-papo/horarios';
import { rotuloTipoItem } from '@/features/bate-papo/itens';
import MiniaturaItem from '@/features/bate-papo/MiniaturaItem';
import { useEventosBatePapo, useTempoReal } from '@/features/bate-papo/contextoTempoReal';
import { useConsultaPeriodica } from '@/features/bate-papo/useConsultaPeriodica';
import { ApiError } from '@/services/api';
import { listarConversas } from '@/services/conversas';
import type { Conversa } from '@/types/conversa';

const INTERVALO = 10_000;
const INTERVALO_CONECTADO = 60_000;

type Estado = { conversas: Conversa[] | null; erro: string | null };

interface ListaConversasProps {
    selecionada?: string;
    compacta?: boolean;
}

function ListaConversas({ selecionada, compacta = false }: ListaConversasProps) {
    const [{ conversas, erro }, setEstado] = useState<Estado>({ conversas: null, erro: null });

    const carregar = useCallback(() => {
        listarConversas()
            .then((lista) => setEstado({ conversas: lista, erro: null }))
            .catch((e: unknown) => setEstado((anterior) => ({
                conversas: anterior.conversas,
                erro: anterior.conversas ? null : e instanceof ApiError ? e.message : 'Não foi possível carregar as conversas.',
            })));
    }, []);

    useEffect(carregar, [carregar]);
    useEventosBatePapo(carregar);
    useConsultaPeriodica(carregar, useTempoReal().conectado ? INTERVALO_CONECTADO : INTERVALO);

    return (
        <div className='flex flex-col gap-6'>
            {!conversas && !erro && (
                <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
                    <LoaderCircle size={18} className='animate-spin' aria-hidden />
                    Carregando…
                </p>
            )}
            {erro && <p role='alert' className='rounded-card bg-danger-soft p-4 text-body text-danger'>{erro}</p>}

            {conversas?.length === 0 && compacta && (
                <p className='text-body text-muted'>Nenhuma outra conversa por enquanto.</p>
            )}
            {conversas?.length === 0 && !compacta && (
                <section className='flex flex-col items-center gap-4 rounded-painel bg-surface px-6 py-12 text-center shadow-card'>
                    <span aria-hidden className='relative mb-2 block h-28 w-36'>
                        <span className='absolute top-0 left-0 grid size-24 place-items-center rounded-[28px] bg-sage-soft text-sage'>
                            <MessageCircle size={40} />
                        </span>
                        <span className='absolute right-0 bottom-0 grid size-18 place-items-center rounded-3xl bg-accent-soft text-accent'>
                            <Heart size={30} />
                        </span>
                    </span>
                    <h2 className='text-title-2'>Nenhuma conversa ainda</h2>
                    <p className='max-w-sm text-body-l text-muted'>
                        Viu uma doação ou um pedido que combina com você? Abra o item e toque em conversar.
                    </p>
                    <Link to='/' className={buttonClasses('dark', 'mt-2')}>Ver doações e pedidos</Link>
                </section>
            )}

            {conversas && conversas.length > 0 && (
                <ul className='flex flex-col gap-1'>
                    {conversas.map((conversa) => (
                        <LinhaConversa key={conversa.id} conversa={conversa} selecionada={conversa.id === selecionada} />
                    ))}
                </ul>
            )}
        </div>
    );
}

function LinhaConversa({ conversa, selecionada }: { conversa: Conversa; selecionada: boolean }) {
    const { item, ultimaMensagem, naoLidas } = conversa;
    const temNovas = naoLidas > 0;

    return (
        <li>
            <Link
                to={`/bate-papo/${conversa.id}`}
                aria-current={selecionada ? 'page' : undefined}
                className={clsx(
                    'flex items-center gap-3.5 rounded-card p-3 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    (temNovas || selecionada) && 'bg-surface',
                    selecionada && 'shadow-card',
                )}
            >
                <MiniaturaItem item={item} className='size-14' />
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <div className='flex items-baseline gap-2'>
                        <p className='min-w-0 flex-1 truncate text-card-title'>{conversa.outraPessoa ?? 'Usuário do Doapp'}</p>
                        {ultimaMensagem && (
                            <time
                                dateTime={ultimaMensagem.enviadaEm}
                                className={clsx('shrink-0 text-caption', temNovas ? 'font-semibold text-accent' : 'text-muted')}
                            >
                                {momentoNaLista(ultimaMensagem.enviadaEm)}
                            </time>
                        )}
                    </div>
                    <p className='truncate text-eyebrow text-muted'>
                        {rotuloTipoItem(item)}: {item.titulo ?? 'item removido'}
                    </p>
                    <div className='flex items-center gap-2'>
                        <p className={clsx('min-w-0 flex-1 truncate text-body', temNovas ? 'font-semibold' : 'text-muted')}>
                            {ultimaMensagem?.minha && 'Você: '}
                            {ultimaMensagem?.conteudo}
                        </p>
                        {temNovas && (
                            <span className='grid h-5.5 min-w-5.5 shrink-0 place-items-center rounded-full bg-accent px-1.5 text-caption-bold text-accent-foreground'>
                                {naoLidas}
                                <span className='sr-only'>{naoLidas === 1 ? ' mensagem não lida' : ' mensagens não lidas'}</span>
                            </span>
                        )}
                    </div>
                </div>
            </Link>
        </li>
    );
}

export default ListaConversas;
