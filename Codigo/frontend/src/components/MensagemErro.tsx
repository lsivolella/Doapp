import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

interface MensagemErroProps {
    id?: string;
    children: ReactNode;
}

/**
 * Mensagem de validação mostrada junto ao campo. Leva ícone e negrito para não depender só de cor
 * (o tema ainda não tem um token para erro).
 */
function MensagemErro({ id, children }: MensagemErroProps) {
    return (
        <p id={id} className="flex items-start gap-1.5 text-label leading-snug font-semibold text-foreground">
            <CircleAlert className="mt-px size-4 shrink-0" strokeWidth={2.5} aria-hidden />
            {children}
        </p>
    );
}

export default MensagemErro;
