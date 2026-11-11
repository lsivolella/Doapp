import clsx from 'clsx';
import { LoaderCircle, MessagesSquare } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import PageHeader from '@/components/PageHeader';
import { momentoNaLista } from '@/features/bate-papo/horarios';
import { rotuloTipoItem } from '@/features/bate-papo/itens';
import MiniaturaItem from '@/features/bate-papo/MiniaturaItem';
import { useConsultaPeriodica } from '@/features/bate-papo/useConsultaPeriodica';
import { ApiError } from '@/services/api';
import { listarConversas } from '@/services/conversas';
import type { Conversa } from '@/types/conversa';

/** De quanto em quanto tempo a lista confere se há mensagens novas. */
const INTERVALO = 10_000;

type Estado = { conversas: Conversa[] | null; erro: string | null };

/** Lista de conversas (`/bate-papo`, F30): a última mensagem de cada uma e quantas ainda não foram lidas. */
function Conversas() {
    const [{ conversas, erro }, setEstado] = useState<Estado>({ conversas: null, erro: null });

    const carregar = useCallback(() => {
        listarConversas()
            .then((lista) => setEstado({ conversas: lista, erro: null }))
            .catch((e: unknown) => setEstado((anterior) => ({
                // Numa consulta periódica que falhou, a lista que já está na tela continua valendo.
                conversas: anterior.conversas,
                erro: anterior.conversas ? null : e instanceof ApiError ? e.message : 'Não foi possível carregar as conversas.',
            })));
    }, []);

    useEffect(carregar, [carregar]);
    useConsultaPeriodica(carregar, INTERVALO);

    return (
        <div className='mx-auto flex max-w-3xl flex-col gap-6 pb-8'>
            <PageHeader title='Bate-papo' subtitle='Suas conversas sobre doações e pedidos. Seus contatos não aparecem para ninguém.' />

            {!conversas && !erro && (
                <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
                    <LoaderCircle size={18} className='animate-spin' aria-hidden />
                    Carregando…
                </p>
            )}
            {erro && <p role='alert' className='rounded-xl bg-danger/10 p-4 text-body text-danger'>{erro}</p>}

            {conversas?.length === 0 && (
                <section className='flex flex-col items-center gap-3 rounded-2xl border border-border/15 bg-surface px-6 py-12 text-center'>
                    <span className='grid size-14 place-items-center rounded-full bg-highlight/25' aria-hidden>
                        <MessagesSquare size={26} />
                    </span>
                    <h2 className='text-subtitle-l'>Nenhuma conversa ainda</h2>
                    <p className='max-w-sm text-body-l leading-snug text-muted'>
                        Viu uma doação ou um pedido que combina com você? Abra o item e toque em conversar.
                    </p>
                    <Link to='/' className={buttonClasses('primary', 'mt-2')}>Ver doações e pedidos</Link>
                </section>
            )}

            {conversas && conversas.length > 0 && (
                <ul className='flex flex-col divide-y divide-border/10 overflow-hidden rounded-2xl border border-border/15 bg-surface'>
                    {conversas.map((conversa) => <LinhaConversa key={conversa.id} conversa={conversa} />)}
                </ul>
            )}
        </div>
    );
}

function LinhaConversa({ conversa }: { conversa: Conversa }) {
    const { item, ultimaMensagem, naoLidas } = conversa;
    const temNovas = naoLidas > 0;

    return (
        <li>
            <Link
                to={`/bate-papo/${conversa.id}`}
                className='flex items-center gap-3 px-4 py-3.5 hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:px-5'
            >
                <MiniaturaItem item={item} className='size-14' />
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <div className='flex items-baseline gap-2'>
                        <p className='min-w-0 flex-1 truncate text-subtitle'>{conversa.outraPessoa ?? 'Usuário do Doapp'}</p>
                        {ultimaMensagem && (
                            <time
                                dateTime={ultimaMensagem.enviadaEm}
                                className={clsx('shrink-0 text-caption', temNovas ? 'font-bold text-foreground' : 'text-muted')}
                            >
                                {momentoNaLista(ultimaMensagem.enviadaEm)}
                            </time>
                        )}
                    </div>
                    <p className='truncate text-caption text-muted'>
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

export default Conversas;
