import { ArchiveRestore, Gift, HandHeart, LoaderCircle, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import Button from '@/components/Button/Button';
import EstadoVazio from '@/components/EstadoVazio';
import PageHeader from '@/components/PageHeader';
import LayoutConta from '@/features/conta/LayoutConta';
import { ApiError } from '@/services/api';
import { listarDoacoesExcluidas, reativarDoacao } from '@/services/doacoes';
import { listarSolicitacoesExcluidas, reativarSolicitacao } from '@/services/solicitacoes';
import type { Doacao } from '@/types/doacao';
import type { Solicitacao } from '@/types/solicitacao';
import { formatarData } from '@/utils/datas';

type Item = { tipo: 'doacao' | 'pedido'; id: string; titulo: string; deletadoEm: string };

function itens(doacoes: Doacao[], pedidos: Solicitacao[]): Item[] {
    return [
        ...doacoes.map((d) => ({ tipo: 'doacao' as const, id: d.id, titulo: d.titulo || 'Item sem nome', deletadoEm: d.deletadoEm ?? d.atualizadaEm })),
        ...pedidos.map((p) => ({ tipo: 'pedido' as const, id: p.id, titulo: p.titulo, deletadoEm: p.deletadoEm ?? p.atualizadaEm })),
    ].sort((a, b) => b.deletadoEm.localeCompare(a.deletadoEm));
}

function ItensExcluidos() {
    const [lista, setLista] = useState<Item[] | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [reativando, setReativando] = useState<string | null>(null);
    const [aviso, setAviso] = useState<string | null>(null);

    const [versao, setVersao] = useState(0);

    useEffect(() => {
        let ativo = true;
        Promise.all([listarDoacoesExcluidas(), listarSolicitacoesExcluidas()])
            .then(([doacoes, pedidos]) => ativo && setLista(itens(doacoes, pedidos)))
            .catch(() => ativo && setErro('Não conseguimos carregar os itens excluídos. Tente de novo.'));
        return () => {
            ativo = false;
        };
    }, [versao]);

    async function reativar(item: Item) {
        setReativando(item.id);
        setAviso(null);
        setErro(null);
        try {
            if (item.tipo === 'doacao') await reativarDoacao(item.id);
            else await reativarSolicitacao(item.id);
            setAviso(`“${item.titulo}” foi reativado.`);
            setVersao((atual) => atual + 1);
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não conseguimos reativar. Tente de novo.');
        } finally {
            setReativando(null);
        }
    }

    return (
        <LayoutConta>
            <div className='flex flex-col gap-8'>
                <PageHeader
                    eyebrow='Gerenciar'
                    title={<>Itens <strong>excluídos</strong></>}
                    subtitle='Doações e pedidos que você excluiu. Reative quando quiser: fotos e histórico continuam lá.'
                />

                {aviso && <p role='status' className='rounded-card bg-sage-soft p-4 text-body'>{aviso}</p>}
                {erro && <p role='alert' className='rounded-card bg-danger-soft p-4 text-body text-danger'>{erro}</p>}

                {!lista && !erro && (
                    <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
                        <LoaderCircle size={18} className='animate-spin' aria-hidden />
                        Carregando…
                    </p>
                )}

                {lista && lista.length === 0 && (
                    <div className='rounded-painel bg-surface px-6 shadow-card'>
                        <EstadoVazio
                            icone={Trash2}
                            iconeApoio={ArchiveRestore}
                            nivelTitulo={2}
                            titulo='Nada por aqui'
                            texto='Quando você excluir uma doação ou um pedido, ele aparece aqui para você reativar se mudar de ideia.'
                        />
                    </div>
                )}

                {lista && lista.length > 0 && (
                    <ul className='flex flex-col gap-4'>
                        {lista.map((item) => (
                            <li key={`${item.tipo}-${item.id}`}>
                                <article className='flex flex-wrap items-center gap-4 rounded-painel bg-surface p-4 shadow-card md:flex-nowrap md:p-5'>
                                    <span aria-hidden className='grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-soft text-muted'>
                                        {item.tipo === 'doacao' ? <Gift size={22} /> : <HandHeart size={22} />}
                                    </span>
                                    <div className='flex min-w-0 flex-1 basis-40 flex-col gap-1'>
                                        <h2 className='font-display text-card-title break-words'>{item.titulo}</h2>
                                        <p className='text-body text-muted'>
                                            {item.tipo === 'doacao' ? 'Doação' : 'Pedido'} · excluído em {formatarData(item.deletadoEm)}
                                        </p>
                                    </div>
                                    <Button
                                        variant='secondary'
                                        onClick={() => reativar(item)}
                                        loading={reativando === item.id}
                                        disabled={reativando !== null && reativando !== item.id}
                                        aria-label={`Reativar ${item.titulo}`}
                                    >
                                        <ArchiveRestore size={18} aria-hidden />
                                        Reativar
                                    </Button>
                                </article>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </LayoutConta>
    );
}

export default ItensExcluidos;
