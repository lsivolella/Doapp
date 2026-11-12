import clsx from 'clsx';

interface RotuloNumeradoProps {
    numero?: string;
    children: string;
    traco?: boolean;
    className?: string;
}

function RotuloNumerado({ numero, children, traco = false, className }: RotuloNumeradoProps) {
    return (
        <p className={clsx('flex items-center gap-3 text-eyebrow text-accent', className)}>
            <span className='whitespace-nowrap'>{numero ? `${numero} · ${children}` : children}</span>
            {traco && <span aria-hidden className='h-px w-14 bg-accent max-sm:hidden' />}
        </p>
    );
}

export default RotuloNumerado;
