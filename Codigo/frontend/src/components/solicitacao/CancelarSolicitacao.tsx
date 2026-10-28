import { useId, useRef, useState } from 'react';

import MensagemErro from '@/components/MensagemErro';
import { ApiError } from '@/services/api';
import { cancelarSolicitacao } from '@/services/solicitacoes';
import type { Solicitacao } from '@/types/solicitacao';
import { botaoSecundario } from './estilos';

interface CancelarSolicitacaoProps {
    solicitacaoId: string;
    aoCancelar: (solicitacao: Solicitacao) => void;
}

/** Botão "Cancelar pedido" com confirmação antes, já que o cancelamento não pode ser desfeito. */
function CancelarSolicitacao({ solicitacaoId, aoCancelar }: CancelarSolicitacaoProps) {
    const dialogo = useRef<HTMLDialogElement>(null);
    const idTitulo = useId();
    const [cancelando, setCancelando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    function abrir() {
        setErro(null);
        dialogo.current?.showModal();
    }

    async function confirmar() {
        setCancelando(true);
        setErro(null);
        try {
            const cancelada = await cancelarSolicitacao(solicitacaoId);
            dialogo.current?.close();
            aoCancelar(cancelada);
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível cancelar. Tente de novo em instantes.');
        } finally {
            setCancelando(false);
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={abrir}
                className="min-h-11 rounded-full px-4 text-button font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
                Cancelar pedido
            </button>

            <dialog
                ref={dialogo}
                aria-labelledby={idTitulo}
                className="m-auto w-[min(calc(100%-2rem),28rem)] rounded-3xl bg-surface p-6 text-foreground backdrop:bg-foreground/55"
            >
                <div className="flex flex-col gap-4">
                    <h2 id={idTitulo} className="text-title-3 leading-snug">
                        Cancelar este pedido?
                    </h2>
                    <p className="text-body-l leading-normal text-muted">
                        Ele deixa de aparecer para as pessoas. Depois de cancelado, não dá para reabrir.
                    </p>
                    {erro && (
                        <div role="alert">
                            <MensagemErro>{erro}</MensagemErro>
                        </div>
                    )}
                    <div className="flex flex-col gap-2 pt-2">
                        <button
                            type="button"
                            onClick={confirmar}
                            disabled={cancelando}
                            className="inline-flex min-h-13 items-center justify-center rounded-full bg-foreground px-7 text-button font-bold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-60"
                        >
                            {cancelando ? 'Cancelando…' : 'Sim, cancelar pedido'}
                        </button>
                        <button type="button" onClick={() => dialogo.current?.close()} className={botaoSecundario}>
                            Manter pedido
                        </button>
                    </div>
                </div>
            </dialog>
        </>
    );
}

export default CancelarSolicitacao;
