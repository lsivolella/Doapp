import { BadgeCheck } from 'lucide-react';
import clsx from 'clsx';

export const EXPLICACAO_SELO = 'Conferimos o CNPJ desta instituição na Receita Federal e ele está ativo.';

interface SeloVerificadoProps {
    className?: string;
    compacto?: boolean;
}

function SeloVerificado({ className, compacto = false }: SeloVerificadoProps) {
    return (
        <span
            title={EXPLICACAO_SELO}
            className={clsx(
                'inline-flex items-center gap-1 rounded-full bg-navy-soft text-eyebrow text-foreground',
                compacto ? 'px-2 py-0.5' : 'px-2.5 py-1',
                className,
            )}
        >
            <BadgeCheck size={compacto ? 14 : 16} className='shrink-0 text-navy' aria-hidden />
            Instituição verificada
        </span>
    );
}

export default SeloVerificado;
