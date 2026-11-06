import { useState, type ReactNode } from 'react';

import Button from '@/components/Button/Button';
import type { ButtonVariant } from '@/components/Button/buttonStyles';
import ConfirmDialog from '@/components/ConfirmDialog';
import { ApiError } from '@/services/api';
import type { Reserva } from '@/types/reserva';

interface AcaoComConfirmacaoProps {
    rotulo: string;
    variant?: ButtonVariant;
    titulo: string;
    descricao: ReactNode;
    rotuloConfirmar: string;
    /** Chama a API; devolve o pedido já atualizado. */
    executar: () => Promise<Reserva>;
    aoConcluir: (reserva: Reserva) => void;
}

/** Botão que pede confirmação antes de uma ação do ciclo da reserva (confirmar, desfazer, cancelar, receber). */
function AcaoComConfirmacao({ rotulo, variant = 'primary', titulo, descricao, rotuloConfirmar, executar, aoConcluir }: AcaoComConfirmacaoProps) {
    const [aberto, setAberto] = useState(false);
    const [executando, setExecutando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    function abrir() {
        setErro(null);
        setAberto(true);
    }

    async function confirmar() {
        setExecutando(true);
        setErro(null);
        try {
            const atualizada = await executar();
            setAberto(false);
            aoConcluir(atualizada);
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível concluir. Tente de novo em instantes.');
        } finally {
            setExecutando(false);
        }
    }

    return (
        <>
            <Button variant={variant} onClick={abrir} className='w-full'>{rotulo}</Button>

            <ConfirmDialog
                open={aberto}
                title={titulo}
                description={
                    <>
                        <div>{descricao}</div>
                        {erro && <p role='alert' className='mt-3 text-body text-danger'>{erro}</p>}
                    </>
                }
                onCancel={() => setAberto(false)}
            >
                <Button variant='outline' onClick={() => setAberto(false)} disabled={executando}>Voltar</Button>
                <Button onClick={confirmar} loading={executando}>{rotuloConfirmar}</Button>
            </ConfirmDialog>
        </>
    );
}

export default AcaoComConfirmacao;
