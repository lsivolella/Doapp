import { MessagesSquare } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import Button from '@/components/Button/Button';
import { buttonClasses, type ButtonVariant } from '@/components/Button/buttonStyles';
import type { EstadoRedirecionamento } from '@/features/autenticacao/destino';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import { ApiError } from '@/services/api';
import { iniciarConversa } from '@/services/conversas';
import type { InicioConversa } from '@/types/conversa';

interface IniciarConversaProps {
    /** Sobre o que é a conversa: a doação, o pedido (solicitação) ou o pedido de reserva. */
    inicio: InicioConversa;
    rotulo: string;
    variant?: ButtonVariant;
    className?: string;
}

/**
 * Botão que abre o bate-papo sobre o item (F29). Se a conversa já existe, abre a mesma.
 * Quem não entrou na conta vai para o login e volta para a página onde estava.
 */
function IniciarConversa({ inicio, rotulo, variant = 'secondary', className }: IniciarConversaProps) {
    const { situacao } = useAutenticacao();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [abrindo, setAbrindo] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    async function abrir() {
        setAbrindo(true);
        setErro(null);
        try {
            const conversa = await iniciarConversa(inicio);
            navigate(`/bate-papo/${conversa.id}`);
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível abrir a conversa. Tente de novo em instantes.');
            setAbrindo(false);
        }
    }

    if (situacao !== 'logado') {
        const estado: EstadoRedirecionamento = { de: pathname };
        return (
            <Link to='/entrar' state={estado} className={buttonClasses(variant, className ?? 'w-full')}>
                <MessagesSquare size={18} aria-hidden />
                Entre para conversar
            </Link>
        );
    }

    return (
        <>
            <Button variant={variant} onClick={abrir} loading={abrindo} icon={<MessagesSquare size={18} aria-hidden />} className={className ?? 'w-full'}>
                {rotulo}
            </Button>
            {erro && <p role='alert' className='text-caption leading-snug text-danger'>{erro}</p>}
        </>
    );
}

export default IniciarConversa;
