import clsx from 'clsx';
import { Link } from 'react-router';

import logo from '@/assets/images/Doapp logo.svg';

interface LogoProps {
    className?: string;
    /** `claro` para fundos escuros, como o rodapé e a tela dividida do login. */
    tom?: 'escuro' | 'claro';
    /** Altura em classes do Tailwind; o padrão é `h-10`. */
    altura?: string;
}

function Logo({ className, tom = 'escuro', altura = 'h-10' }: LogoProps) {
    return (
        <Link
            to='/'
            aria-label='Doapp, ir para o início'
            className={clsx(
                'block shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
                className,
            )}
        >
            <span
                aria-hidden
                className={clsx('block aspect-[1259/445]', altura, tom === 'claro' ? 'bg-background' : 'bg-foreground')}
                style={{ maskImage: `url("${logo}")`, maskSize: 'contain', maskRepeat: 'no-repeat' }}
            />
        </Link>
    );
}

export default Logo;
