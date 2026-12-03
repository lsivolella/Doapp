import { useState } from 'react';

import Button from '@/components/Button/Button';
import ConfirmDialog from '@/components/ConfirmDialog';
import { ApiError } from '@/services/api';
import { excluirSolicitacao } from '@/services/solicitacoes';
import type { Solicitacao } from '@/types/solicitacao';

interface ExcluirSolicitacaoProps {
    solicitacaoId: string;
    aoExcluir: (solicitacao: Solicitacao) => void;
}

function ExcluirSolicitacao({ solicitacaoId, aoExcluir }: ExcluirSolicitacaoProps) {
    const [aberto, setAberto] = useState(false);
    const [excluindo, setExcluindo] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    function abrir() {
        setErro(null);
        setAberto(true);
    }

    async function confirmar() {
        setExcluindo(true);
        setErro(null);
        try {
            const excluida = await excluirSolicitacao(solicitacaoId);
            setAberto(false);
            aoExcluir(excluida);
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível excluir. Tente de novo em instantes.');
        } finally {
            setExcluindo(false);
        }
    }

    return (
        <>
            <Button variant='link' onClick={abrir} className='min-h-11 self-center text-danger'>Excluir pedido</Button>

            <ConfirmDialog
                open={aberto}
                title='Excluir este pedido?'
                description={
                    <>
                        <p>Ele some para as pessoas, mas fica guardado. Se mudar de ideia, reative em Menu › Itens excluídos.</p>
                        {erro && <p role='alert' className='mt-3 text-body text-danger'>{erro}</p>}
                    </>
                }
                onCancel={() => setAberto(false)}
            >
                <Button variant='outline' onClick={() => setAberto(false)} disabled={excluindo}>Manter pedido</Button>
                <Button onClick={confirmar} loading={excluindo}>Sim, excluir pedido</Button>
            </ConfirmDialog>
        </>
    );
}

export default ExcluirSolicitacao;
