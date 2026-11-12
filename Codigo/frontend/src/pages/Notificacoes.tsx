import clsx from 'clsx';
import { Bell, LoaderCircle, MessageCircle, Sparkles, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import PageHeader from '@/components/PageHeader';
import { useNaoLidas } from '@/features/notificacoes/useNaoLidas';
import { ApiError } from '@/services/api';
import { listarNotificacoes, marcarComoLida, marcarTodasComoLidas } from '@/services/notificacoes';
import type { Notificacao, TipoNotificacao } from '@/types/notificacao';

const ICONES: Record<TipoNotificacao, LucideIcon> = { COMBINACAO: Sparkles, MENSAGEM: MessageCircle, STATUS: Bell };

const FORMATO = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function Notificacoes() {
    const navigate = useNavigate();
    const { recarregar } = useNaoLidas();
    const [notificacoes, setNotificacoes] = useState<Notificacao[] | null>(null);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        let ativo = true;
        listarNotificacoes()
            .then((lista) => ativo && setNotificacoes(lista))
            .catch((e: unknown) => ativo && setErro(e instanceof ApiError ? e.message : 'Não foi possível carregar as notificações.'));
        return () => {
            ativo = false;
        };
    }, []);

    const temNaoLidas = notificacoes?.some((n) => !n.lida) ?? false;

    function marcarNaLista(id?: string) {
        setNotificacoes((lista) => lista?.map((n) => (!id || n.id === id ? { ...n, lida: true } : n)) ?? null);
    }

    async function abrir(notificacao: Notificacao) {
        if (!notificacao.lida) {
            await marcarComoLida(notificacao.id).catch(() => {});
            marcarNaLista(notificacao.id);
            recarregar();
        }
        if (notificacao.link) navigate(notificacao.link);
    }

    async function lerTodas() {
        await marcarTodasComoLidas().catch(() => {});
        marcarNaLista();
        recarregar();
    }

    return (
        <div className='flex flex-col gap-8'>
            <PageHeader
                title='Notificações'
                subtitle='Novidades sobre suas doações e pedidos.'
                actions={temNaoLidas && (
                    <button type='button' onClick={lerTodas} className='text-label font-bold text-accent hover:underline'>
                        Marcar todas como lidas
                    </button>
                )}
            />

            {!notificacoes && !erro && (
                <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
                    <LoaderCircle size={18} className='animate-spin' aria-hidden />
                    Carregando…
                </p>
            )}
            {erro && <p role='alert' className='rounded-xl bg-danger/10 p-4 text-body text-danger'>{erro}</p>}

            {notificacoes?.length === 0 && <p className='py-8 text-body text-muted'>Você ainda não tem notificações.</p>}

            {notificacoes && notificacoes.length > 0 && (
                <ul className='flex flex-col gap-3'>
                    {notificacoes.map((notificacao) => {
                        const Icone = ICONES[notificacao.tipo] ?? Bell;
                        return (
                            <li key={notificacao.id}>
                                <button
                                    type='button'
                                    onClick={() => abrir(notificacao)}
                                    className={clsx(
                                        'flex w-full items-start gap-3 rounded-2xl border p-4 text-left',
                                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                        notificacao.lida ? 'border-border/15 bg-surface hover:bg-background' : 'border-accent bg-accent/10',
                                    )}
                                >
                                    {notificacao.fotoUrl
                                        ? <img src={notificacao.fotoUrl} alt='' className='size-12 shrink-0 rounded-lg bg-border/5 object-cover' />
                                        : (
                                            <span aria-hidden className='grid size-12 shrink-0 place-items-center rounded-lg bg-background'>
                                                <Icone size={20} className={clsx(!notificacao.lida && 'text-accent')} />
                                            </span>
                                        )}
                                    <span className='flex flex-1 flex-col gap-1'>
                                        {!notificacao.lida && <span className='sr-only'>Não lida:</span>}
                                        <span className={clsx('text-body leading-snug', !notificacao.lida && 'font-bold')}>{notificacao.mensagem}</span>
                                        <time dateTime={notificacao.dataHora} className='text-caption text-muted'>
                                            {FORMATO.format(new Date(notificacao.dataHora))}
                                        </time>
                                    </span>
                                    {!notificacao.lida && <span aria-hidden className='mt-1.5 size-2.5 shrink-0 rounded-full bg-accent' />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default Notificacoes;
