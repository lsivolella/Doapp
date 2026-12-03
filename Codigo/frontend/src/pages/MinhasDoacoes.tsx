import { Gift, Heart, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import AbasSegmentadas from '@/components/AbasSegmentadas';
import Button from '@/components/Button/Button';
import { buttonClasses } from '@/components/Button/buttonStyles';
import ConfirmDialog from '@/components/ConfirmDialog';
import EstadoVazio from '@/components/EstadoVazio';
import PageHeader from '@/components/PageHeader';
import LayoutConta from '@/features/conta/LayoutConta';
import { ABAS, abaDaDoacao, abaDoParametro, type AbaMinhasDoacoes } from '@/features/minhas-doacoes/abas';
import LinhaDoacao from '@/features/minhas-doacoes/LinhaDoacao';
import { useMinhasDoacoes } from '@/features/minhas-doacoes/useMinhasDoacoes';
import { ApiError } from '@/services/api';
import { cancelarDoacao, descartarRascunho, excluirDoacao } from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

type Confirmacao = { tipo: 'cancelar' | 'descartar' | 'excluir'; doacao: Doacao };

const TEXTOS_CONFIRMACAO = {
    cancelar: {
        titulo: 'Cancelar esta doação?',
        descricao: 'Ela sai da vitrine e quem tinha interesse é avisado. Não dá para desfazer.',
        confirmar: 'Sim, cancelar',
        erro: 'Não conseguimos cancelar a doação. Tente de novo.',
    },
    descartar: {
        titulo: 'Descartar o rascunho?',
        descricao: 'O rascunho e as fotos dele são apagados. Não dá para desfazer.',
        confirmar: 'Sim, descartar',
        erro: 'Não conseguimos descartar o rascunho. Tente de novo.',
    },
    excluir: {
        titulo: 'Excluir esta doação?',
        descricao: 'Ela some da sua lista e da vitrine, mas fica guardada com as fotos. Se mudar de ideia, reative em Menu › Itens excluídos.',
        confirmar: 'Sim, excluir',
        erro: 'Não conseguimos excluir a doação. Tente de novo.',
    },
};

function MinhasDoacoes() {
    const { doacoes, carregando, erro, recarregar } = useMinhasDoacoes();
    const [parametros, setParametros] = useSearchParams();
    const aba = abaDoParametro(parametros.get('aba'));
    const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);
    const [enviando, setEnviando] = useState(false);
    const [erroAcao, setErroAcao] = useState<string | null>(null);

    function trocarAba(nova: AbaMinhasDoacoes) {
        setParametros({ aba: nova }, { replace: true });
    }

    function fecharConfirmacao() {
        setConfirmacao(null);
        setErroAcao(null);
    }

    async function confirmar() {
        if (!confirmacao) return;
        setEnviando(true);
        setErroAcao(null);
        try {
            if (confirmacao.tipo === 'cancelar') await cancelarDoacao(confirmacao.doacao.id);
            else if (confirmacao.tipo === 'excluir') await excluirDoacao(confirmacao.doacao.id);
            else await descartarRascunho(confirmacao.doacao.id);
            fecharConfirmacao();
            recarregar();
        } catch (e) {
            setErroAcao(e instanceof ApiError ? e.message : TEXTOS_CONFIRMACAO[confirmacao.tipo].erro);
        } finally {
            setEnviando(false);
        }
    }

    const daAba = doacoes?.filter((doacao) => abaDaDoacao(doacao) === aba) ?? [];
    const abas = ABAS.map(({ id, rotulo }) => ({
        id,
        rotulo,
        total: doacoes?.filter((doacao) => abaDaDoacao(doacao) === id).length,
    }));
    const textos = confirmacao && TEXTOS_CONFIRMACAO[confirmacao.tipo];

    return (
        <LayoutConta>
            <div className='flex flex-col gap-8'>
                <PageHeader
                    eyebrow='Gerenciar'
                    title={<>Minhas <strong>doações</strong></>}
                    actions={
                        <Link to='/adicionar/item' className={buttonClasses('primary')}>
                            <Gift size={18} aria-hidden />
                            Doar um item
                        </Link>
                    }
                />

                {carregando && (
                    <p role='status' className='flex items-center gap-2 py-8 text-body text-muted'>
                        <LoaderCircle size={18} className='animate-spin' aria-hidden />
                        Carregando…
                    </p>
                )}
                {erro && <p role='alert' className='rounded-card bg-danger-soft p-4 text-body text-danger'>{erro}</p>}

                {doacoes && doacoes.length === 0 && (
                    <div className='rounded-painel bg-surface px-6 shadow-card'>
                        <EstadoVazio
                            icone={Gift}
                            iconeApoio={Heart}
                            nivelTitulo={2}
                            titulo='Você ainda não doou nada'
                            texto='Tem algo parado em casa? Um sofá, roupas que não servem mais, livros… alguém perto de você pode precisar.'
                        >
                            <Link to='/adicionar/item' className={buttonClasses('primary')}>Doar meu primeiro item</Link>
                            <Link to='/' className={buttonClasses('secondary')}>Ver pedidos perto de mim</Link>
                        </EstadoVazio>
                    </div>
                )}

                {doacoes && doacoes.length > 0 && (
                    <>
                        <AbasSegmentadas rotulo='Situação das doações' abas={abas} ativa={aba} onTrocar={trocarAba}>
                            {daAba.length === 0 ? (
                                <p className='py-8 text-body-l text-muted'>{ABAS.find(({ id }) => id === aba)?.vazio}</p>
                            ) : (
                                <ul className='flex flex-col gap-4'>
                                    {daAba.map((doacao) => (
                                        <li key={doacao.id}>
                                            <LinhaDoacao
                                                doacao={doacao}
                                                onCancelar={(alvo) => setConfirmacao({ tipo: 'cancelar', doacao: alvo })}
                                                onDescartar={(alvo) => setConfirmacao({ tipo: 'descartar', doacao: alvo })}
                                                onExcluir={(alvo) => setConfirmacao({ tipo: 'excluir', doacao: alvo })}
                                            />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </AbasSegmentadas>
                    </>
                )}
            </div>

            <ConfirmDialog
                open={confirmacao !== null}
                title={textos?.titulo ?? ''}
                description={textos?.descricao}
                onCancel={fecharConfirmacao}
            >
                {erroAcao && <p role='alert' className='text-body leading-snug text-danger sm:mr-auto sm:self-center'>{erroAcao}</p>}
                <Button variant='outline' onClick={fecharConfirmacao} disabled={enviando}>Voltar</Button>
                <Button onClick={confirmar} loading={enviando}>{textos?.confirmar}</Button>
            </ConfirmDialog>
        </LayoutConta>
    );
}

export default MinhasDoacoes;
