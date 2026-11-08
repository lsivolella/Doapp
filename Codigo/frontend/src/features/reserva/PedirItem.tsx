import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import Button from '@/components/Button/Button';
import { buttonClasses } from '@/components/Button/buttonStyles';
import type { EstadoRedirecionamento } from '@/features/autenticacao/destino';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import { ApiError } from '@/services/api';
import { pedirItem } from '@/services/reservas';

interface PedirItemProps {
    doacaoId: string;
    /** Chamado depois que o pedido foi feito, para a página recarregar a doação. */
    aoPedir: () => void;
}

/** Botão "Pedir item". Quem não entrou na conta vai para o login e volta para esta doação. */
function PedirItem({ doacaoId, aoPedir }: PedirItemProps) {
    const { situacao } = useAutenticacao();
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    async function pedir() {
        setEnviando(true);
        setErro(null);
        try {
            await pedirItem(doacaoId);
            aoPedir();
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível enviar o pedido. Tente de novo em instantes.');
        } finally {
            setEnviando(false);
        }
    }

    const estado: EstadoRedirecionamento = { de: `/doacoes/${doacaoId}` };

    return (
        <>
            <h2 className='hidden text-subtitle lg:block'>Quer este item?</h2>
            {situacao === 'logado' ? (
                <Button onClick={pedir} loading={enviando} icon={<MessageCircle size={18} aria-hidden />} className='w-full'>
                    Pedir item
                </Button>
            ) : (
                <Link to='/entrar' state={estado} className={buttonClasses('primary', 'w-full')}>
                    <MessageCircle size={18} aria-hidden />
                    Entre para pedir o item
                </Link>
            )}
            {erro && <p role='alert' className='text-caption leading-snug text-danger'>{erro}</p>}
            <p className='text-center text-caption leading-snug text-muted lg:text-left'>
                O doador vai receber o seu pedido e escolher para quem reservar. Seus contatos não são compartilhados.
            </p>
        </>
    );
}

export default PedirItem;
