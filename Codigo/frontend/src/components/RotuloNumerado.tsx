import clsx from 'clsx';

interface RotuloNumeradoProps {
    /** Número ou palavra antes do ponto, como "01" ou "Explorar". */
    numero?: string;
    children: string;
    /** Mostra o traço depois do texto, como nas seções da página inicial. */
    traco?: boolean;
    className?: string;
}

/** Rótulo pequeno em mono acima dos títulos (ex.: 01 · PERTO DE VOCÊ). */
function RotuloNumerado({ numero, children, traco = false, className }: RotuloNumeradoProps) {
    return (
        <p className={clsx('flex items-center gap-3 text-eyebrow text-accent', className)}>
            <span>{numero ? `${numero} · ${children}` : children}</span>
            {traco && <span aria-hidden className='h-px w-14 bg-accent' />}
        </p>
    );
}

export default RotuloNumerado;
