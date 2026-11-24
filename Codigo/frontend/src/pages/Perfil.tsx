import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { useSearchParams } from 'react-router';

import PageHeader from '@/components/PageHeader';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import LayoutConta from '@/features/conta/LayoutConta';
import AbaDoacoes from '@/features/perfil/AbaDoacoes';
import AbaPedidos from '@/features/perfil/AbaPedidos';
import { usePerfil } from '@/hooks/usePerfil';
import type { Contadores, Perfil as DadosPerfil } from '@/types/perfil';

type Aba = keyof Contadores;

const ABAS: { id: Aba; rotulo: string }[] = [
    { id: 'doando', rotulo: 'Doando' },
    { id: 'doados', rotulo: 'Doados' },
    { id: 'pedindo', rotulo: 'Pedindo' },
    { id: 'recebidos', rotulo: 'Recebidos' },
];

function conteudo(aba: Aba, perfil: DadosPerfil) {
    switch (aba) {
        case 'doando': return <AbaDoacoes doacoes={perfil.doando} vazio='Você não tem doações disponíveis no momento.' />;
        case 'doados': return <AbaDoacoes doacoes={perfil.doados} vazio='Suas doações entregues aparecem aqui.' />;
        case 'pedindo': return <AbaPedidos pedidos={perfil.pedindo} vazio='Você não está pedindo nada no momento.' />;
        case 'recebidos': return <AbaPedidos pedidos={perfil.recebidos} vazio='O que você receber aparece aqui.' />;
    }
}

function Perfil() {
    const { usuario } = useAutenticacao();
    const { perfil, carregando, erro } = usePerfil();
    const [parametros, setParametros] = useSearchParams();
    const aba = ABAS.find(({ id }) => id === parametros.get('aba'))?.id ?? 'doando';

    function trocarAba(nova: Aba) {
        setParametros({ aba: nova }, { replace: true });
    }

    function navegarPeloTeclado(evento: KeyboardEvent, indice: number) {
        const passo = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
        if (!passo) return;
        const proxima = ABAS[(indice + passo + ABAS.length) % ABAS.length].id;
        trocarAba(proxima);
        document.getElementById(`aba-${proxima}`)?.focus();
    }

    return (
        <LayoutConta>
            <div className='flex flex-col gap-8'>
                <PageHeader title={usuario?.nome ?? 'Você'} subtitle='Acompanhe suas doações, seus pedidos de ajuda e os itens que você quer.' />
    
                {carregando && (
                    <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
                        <LoaderCircle size={18} className='animate-spin' aria-hidden />
                        Carregando…
                    </p>
                )}
                {erro && <p role='alert' className='rounded-xl bg-danger/10 p-4 text-body text-danger'>{erro}</p>}
    
                {perfil && (
                    <>
                        <div role='tablist' aria-label='Suas doações e pedidos' className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
                            {ABAS.map(({ id, rotulo }, indice) => {
                                const ativa = id === aba;
                                return (
                                    <button
                                        key={id}
                                        id={`aba-${id}`}
                                        type='button'
                                        role='tab'
                                        aria-label={`${rotulo} (${perfil.contadores[id]})`}
                                        aria-selected={ativa}
                                        aria-controls='painel-perfil'
                                        tabIndex={ativa ? 0 : -1}
                                        onClick={() => trocarAba(id)}
                                        onKeyDown={(evento) => navegarPeloTeclado(evento, indice)}
                                        className={clsx(
                                            'flex flex-col items-center gap-1 rounded-xl border px-4 py-3',
                                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                            ativa ? 'border-accent bg-accent/10' : 'border-border/15 bg-surface hover:bg-background',
                                        )}
                                    >
                                        <span className='text-title-3 leading-none'>{perfil.contadores[id]}</span>
                                        <span className='text-caption-medium'>{rotulo}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div id='painel-perfil' role='tabpanel' aria-labelledby={`aba-${aba}`}>
                            {conteudo(aba, perfil)}
                        </div>
                    </>
                )}
            </div>
        </LayoutConta>
    );
}

export default Perfil;
