import clsx from 'clsx';
import { Link } from 'react-router';

import logo from '@/assets/images/Doapp logo.svg';

interface LogoProps {
    className?: string;
    tom?: 'escuro' | 'claro';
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
