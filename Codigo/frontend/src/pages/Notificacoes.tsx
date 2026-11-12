import clsx from 'clsx';
import { Bell, HandHelping, LoaderCircle, MessageCircle, Sparkles, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import Button from '@/components/Button/Button';
import RotuloNumerado from '@/components/RotuloNumerado';
import LayoutConta from '@/features/conta/LayoutConta';
import { agrupar, quando, rotuloDaAcao } from '@/features/notificacoes/formatos';
import { useNaoLidas } from '@/features/notificacoes/useNaoLidas';
import { ApiError } from '@/services/api';
import { listarNotificacoes, marcarComoLida, marcarTodasComoLidas } from '@/services/notificacoes';
import type { Notificacao, TipoNotificacao } from '@/types/notificacao';

const ICONES: Record<TipoNotificacao, { Icone: LucideIcon; cores: string }> = {
    STATUS: { Icone: HandHelping, cores: 'bg-accent-soft text-accent' },
    MENSAGEM: { Icone: MessageCircle, cores: 'bg-sage-soft text-sage' },
    COMBINACAO: { Icone: Sparkles, cores: 'bg-highlight-soft text-highlight' },
};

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
        <LayoutConta>
            <div className='flex flex-col gap-7 pb-8'>
                <header className='flex flex-wrap items-end justify-between gap-4'>
                    <div className='flex flex-col gap-3'>
                        <RotuloNumerado>Novidades</RotuloNumerado>
                        <h1 className='text-title-1 md:text-display'>Notifica<strong>ções</strong></h1>
                    </div>
                    {temNaoLidas && (
                        <button type='button' onClick={lerTodas} className='text-label text-accent hover:underline'>
                            Marcar tudo como lido
                        </button>
                    )}
                </header>
    
                {!notificacoes && !erro && (
                    <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
                        <LoaderCircle size={18} className='animate-spin' aria-hidden />
                        Carregando…
                    </p>
                )}
                {erro && <p role='alert' className='rounded-card bg-danger-soft p-4 text-body text-danger'>{erro}</p>}
    
                {notificacoes?.length === 0 && (
                    <section className='flex flex-col items-center gap-4 rounded-painel bg-surface px-6 py-12 text-center shadow-card'>
                        <span aria-hidden className='grid size-20 place-items-center rounded-3xl bg-highlight-soft text-highlight'>
                            <Bell size={36} />
                        </span>
                        <h2 className='text-title-2'>Nada por aqui ainda</h2>
                        <p className='max-w-sm text-body-l text-muted'>Você ainda não tem notificações.</p>
                    </section>
                )}
    
                {notificacoes && notificacoes.length > 0 && agrupar(notificacoes).map(([grupo, lista]) => (
                    <section key={grupo} aria-label={grupo} className='flex flex-col gap-5'>
                        <h2 className='text-eyebrow text-muted'>{grupo}</h2>
                        <ul className='flex flex-col gap-5'>
                            {lista.map((notificacao) => (
                                <CartaoNotificacao key={notificacao.id} notificacao={notificacao} aoAbrir={() => abrir(notificacao)} />
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </LayoutConta>
    );
}

function CartaoNotificacao({ notificacao, aoAbrir }: { notificacao: Notificacao; aoAbrir: () => void }) {
    const { Icone, cores } = ICONES[notificacao.tipo] ?? ICONES.STATUS;
    const naoLida = !notificacao.lida;
    const acao = rotuloDaAcao(notificacao);

    return (
        <li
            className={clsx(
                'flex flex-col gap-4 rounded-card p-5 sm:flex-row sm:items-center',
                naoLida ? 'bg-surface' : 'border border-line bg-background',
            )}
        >
            <div className='flex min-w-0 flex-1 items-center gap-4'>
                <span aria-hidden className={clsx('grid size-13 shrink-0 place-items-center rounded-full', cores)}>
                    <Icone size={22} />
                </span>
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <p className='text-card-title'>
                        {naoLida && <span className='sr-only'>Não lida: </span>}
                        {notificacao.titulo ?? notificacao.mensagem}
                    </p>
                    {notificacao.titulo && <p className='text-body text-muted'>{notificacao.mensagem}</p>}
                </div>
                <time
                    dateTime={notificacao.dataHora}
                    className={clsx('shrink-0 self-start text-caption sm:self-center', naoLida ? 'text-accent' : 'text-faint')}
                >
                    {quando(notificacao.dataHora)}
                </time>
            </div>
            {acao && (
                <Button variant={naoLida ? 'primary' : 'secondary'} onClick={aoAbrir} className='shrink-0 max-sm:w-full'>
                    {acao}
                </Button>
            )}
        </li>
    );
}

export default Notificacoes;
