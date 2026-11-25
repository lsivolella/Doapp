import clsx from 'clsx';
import { ArrowLeft, Check, CheckCheck, LoaderCircle } from 'lucide-react';
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';

import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import AvisoInteresse from '@/features/bate-papo/AvisoInteresse';
import AvisoSeguranca from '@/features/bate-papo/AvisoSeguranca';
import CaixaMensagem from '@/features/bate-papo/CaixaMensagem';
import ListaConversas from '@/features/bate-papo/ListaConversas';
import PainelItem from '@/features/bate-papo/PainelItem';
import { useNaoLidas } from '@/features/bate-papo/contextoNaoLidas';
import { hora, mesmoDia, rotuloDoDia } from '@/features/bate-papo/horarios';
import { caminhoDoItem, rotuloTipoItem } from '@/features/bate-papo/itens';
import MiniaturaItem from '@/features/bate-papo/MiniaturaItem';
import { useEventosBatePapo, useTempoReal } from '@/features/bate-papo/contextoTempoReal';
import { useConsultaPeriodica } from '@/features/bate-papo/useConsultaPeriodica';
import AvisoPagina from '@/features/solicitacao/AvisoPagina';
import { ApiError } from '@/services/api';
import { buscarConversa, enviarMensagem, listarMensagens, marcarComoLidas } from '@/services/conversas';
import type { Conversa as ConversaTipo, Mensagem } from '@/types/conversa';

const INTERVALO = 4_000;
const INTERVALO_CONECTADO = 30_000;

type Estado = { id: string; conversa: ConversaTipo | null; mensagens: Mensagem[]; erro: string | null };

function juntar(atuais: Mensagem[], novas: Mensagem[]) {
    const vistas = new Map(atuais.map((mensagem) => [mensagem.id, mensagem]));
    novas.forEach((mensagem) => vistas.set(mensagem.id, mensagem));
    return [...vistas.values()].sort((a, b) => a.enviadaEm.localeCompare(b.enviadaEm));
}

function sugestoesPara(conversa: ConversaTipo, mensagens: Mensagem[]) {
    if (mensagens.length > 0 || conversa.souAutor) return [];
    return conversa.item.tipo === 'DOACAO'
        ? ['Olá! O item ainda está disponível?', 'Oi! Tenho interesse. Como podemos combinar a entrega?']
        : ['Olá! Tenho algo que pode ajudar no seu pedido.', 'Oi! Ainda precisa deste item?'];
}

function Conversa() {
    const { id = '' } = useParams();
    const { situacao } = useAutenticacao();
    const naoLidas = useNaoLidas();
    const [estado, setEstado] = useState<Estado | null>(null);
    const fim = useRef<HTMLDivElement>(null);
    const rolarAteOFim = useRef(true);

    const atual = estado?.id === id ? estado : null;
    const mensagens = atual?.mensagens ?? [];
    const ultima = mensagens.at(-1)?.enviadaEm;

    useEffect(() => {
        let ativo = true;
        Promise.all([buscarConversa(id), listarMensagens(id)])
            .then(([conversa, lista]) => ativo && setEstado({ id, conversa, mensagens: lista, erro: null }))
            .catch((e: unknown) => {
                const erro = e instanceof ApiError && e.status === 404
                    ? 'Não encontramos esta conversa.'
                    : e instanceof ApiError ? e.message : 'Não foi possível abrir a conversa.';
                if (ativo) setEstado({ id, conversa: null, mensagens: [], erro });
            });
        return () => {
            ativo = false;
        };
    }, [id]);

    const buscarNovas = useCallback(() => {
        if (!atual?.conversa) return;
        listarMensagens(id, ultima)
            .then((novas) => {
                if (novas.length === 0) return;
                setEstado((anterior) => anterior?.id === id
                    ? { ...anterior, mensagens: juntar(anterior.mensagens, novas) }
                    : anterior);
            })
            .catch(() => {});
    }, [atual?.conversa, id, ultima]);

    useEventosBatePapo((evento) => {
        if (evento.conversaId !== id) return;
        setEstado((anterior) => {
            if (anterior?.id !== id) return anterior;
            if (evento.tipo === 'MENSAGEM') return { ...anterior, mensagens: juntar(anterior.mensagens, [evento.mensagem]) };
            return { ...anterior, mensagens: anterior.mensagens.map((m) => (m.minha ? { ...m, lida: true } : m)) };
        });
    });
    useConsultaPeriodica(buscarNovas, useTempoReal().conectado ? INTERVALO_CONECTADO : INTERVALO, !!atual?.conversa);

    const temNaoLidas = mensagens.some((mensagem) => !mensagem.minha && !mensagem.lida);
    const atualizarAviso = naoLidas.atualizar;
    useEffect(() => {
        if (!temNaoLidas || document.visibilityState !== 'visible') return;
        marcarComoLidas(id)
            .then(() => {
                setEstado((anterior) => anterior?.id === id
                    ? { ...anterior, mensagens: anterior.mensagens.map((m) => (m.minha ? m : { ...m, lida: true })) }
                    : anterior);
                atualizarAviso();
            })
            .catch(() => {});
    }, [temNaoLidas, id, atualizarAviso]);

    useEffect(() => {
        const aoRolar = () => {
            rolarAteOFim.current = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 160;
        };
        window.addEventListener('scroll', aoRolar, { passive: true });
        return () => window.removeEventListener('scroll', aoRolar);
    }, []);
    useLayoutEffect(() => {
        if (rolarAteOFim.current) fim.current?.scrollIntoView?.({ block: 'end' });
    }, [mensagens.length]);

    async function enviar(conteudo: string) {
        const enviada = await enviarMensagem(id, conteudo);
        rolarAteOFim.current = true;
        setEstado((anterior) => anterior?.id === id
            ? { ...anterior, mensagens: juntar(anterior.mensagens, [enviada]) }
            : anterior);
    }

    if (!atual) {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }
    if (atual.erro || !atual.conversa) return <AvisoPagina titulo='Algo deu errado' mensagem={atual.erro ?? undefined} />;

    const { conversa } = atual;
    const minhaUltima = mensagens.findLast((mensagem) => mensagem.minha)?.id;
    const nome = conversa.outraPessoa ?? 'Usuário do Doapp';

    return (
        <div className='mx-auto grid max-w-7xl gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)_17rem]'>
            <aside aria-label='Suas conversas' className='flex flex-col gap-4 max-lg:hidden lg:sticky lg:top-6 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto'>
                <p className='text-eyebrow text-accent'>Mensagens</p>
                <ListaConversas selecionada={id} compacta />
            </aside>
        <div className='mx-auto flex min-h-[calc(100dvh-12rem)] w-full max-w-3xl flex-col'>
            <header className='sticky top-0 z-10 -mx-4 flex items-center gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-card md:border md:px-5 md:shadow-card'>
                <Link
                    to='/bate-papo'
                    aria-label='Voltar para as conversas'
                    className='grid size-11 shrink-0 place-items-center rounded-full bg-background hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-accent'
                >
                    <ArrowLeft size={24} aria-hidden />
                </Link>
                <MiniaturaItem item={conversa.item} className='size-12' />
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <h1 className='truncate text-title-3'>{nome}</h1>
                    <Link to={caminhoDoItem(conversa.item)} className='truncate text-eyebrow text-muted underline-offset-4 hover:underline'>
                        {rotuloTipoItem(conversa.item)}: {conversa.item.titulo ?? 'item removido'}
                    </Link>
                </div>
                {conversa.reserva && (
                    <Link to={`/reservas/${conversa.reserva.id}`} className='shrink-0 rounded-full border-[1.5px] border-foreground px-4 py-2 text-label hover:bg-background'>
                        Ver reserva
                    </Link>
                )}
            </header>

            <section aria-label={`Conversa com ${nome}`} className='flex flex-1 flex-col gap-2 py-5'>
                <AvisoSeguranca />
                <AvisoInteresse key={conversa.id} conversa={conversa} />
                {mensagens.length === 0 && (
                    <p className='py-6 text-center text-body text-muted'>
                        {conversa.souAutor ? `Mande a primeira mensagem para ${nome}.` : 'Mande a primeira mensagem. Seus contatos não aparecem para a outra pessoa.'}
                    </p>
                )}
                <ol aria-label='Mensagens' className='flex flex-col gap-1.5' aria-live='polite' aria-relevant='additions'>
                    {mensagens.map((mensagem, indice) => {
                        const anterior = mensagens[indice - 1];
                        const novoDia = !anterior || !mesmoDia(anterior.enviadaEm, mensagem.enviadaEm);
                        const agrupada = !novoDia && anterior?.minha === mensagem.minha;
                        return (
                            <Fragment key={mensagem.id}>
                                {novoDia && (
                                    <li aria-hidden className='my-3 self-center text-eyebrow text-muted'>
                                        {rotuloDoDia(mensagem.enviadaEm)}
                                    </li>
                                )}
                                <BalaoMensagem mensagem={mensagem} nome={nome} agrupada={agrupada} mostrarLeitura={mensagem.id === minhaUltima} />
                            </Fragment>
                        );
                    })}
                </ol>
                <div ref={fim} />
            </section>

            <div
                className={clsx(
                    'sticky -mx-4 border-t border-line bg-surface/95 px-4 pt-3 pb-3 backdrop-blur md:mx-0 md:rounded-t-card md:border-x',
                    situacao === 'logado' ? 'bottom-[calc(3.9rem+env(safe-area-inset-bottom))] lg:bottom-0' : 'bottom-0',
                )}
            >
                <CaixaMensagem enviar={enviar} sugestoes={sugestoesPara(conversa, mensagens)} />
            </div>
        </div>
            <aside className='max-xl:hidden xl:sticky xl:top-6 xl:self-start'>
                <PainelItem conversa={conversa} />
            </aside>
        </div>
    );
}

interface BalaoMensagemProps {
    mensagem: Mensagem;
    nome: string;
    agrupada: boolean;
    mostrarLeitura: boolean;
}

function BalaoMensagem({ mensagem, nome, agrupada, mostrarLeitura }: BalaoMensagemProps) {
    const { minha } = mensagem;
    return (
        <li className={clsx('flex max-w-[85%] flex-col gap-1 md:max-w-[70%]', minha ? 'items-end self-end' : 'items-start self-start', !agrupada && 'mt-2')}>
            <span className='sr-only'>{minha ? 'Você' : nome}:</span>
            <p
                className={clsx(
                    'rounded-[20px] px-4 py-2.5 text-body-l break-words whitespace-pre-line',
                    minha ? 'rounded-br-md bg-foreground text-background' : 'rounded-bl-md bg-surface shadow-card',
                )}
            >
                {mensagem.conteudo}
            </p>
            <span className='flex items-center gap-1 px-2 text-caption text-muted'>
                <time dateTime={mensagem.enviadaEm}>{hora(mensagem.enviadaEm)}</time>
                {mostrarLeitura && (mensagem.lida
                    ? <><CheckCheck size={14} aria-hidden /> Vista</>
                    : <><Check size={14} aria-hidden /> Enviada</>)}
            </span>
        </li>
    );
}

export default Conversa;
