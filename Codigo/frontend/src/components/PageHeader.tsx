import clsx from 'clsx';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';

import RotuloNumerado from './RotuloNumerado';

interface PageHeaderProps {
    title: ReactNode;
    subtitle?: string;
    eyebrow?: string;
    backTo?: string;
    actions?: ReactNode;
    titleRef?: Ref<HTMLHeadingElement>;
}

function PageHeader({ title, subtitle, eyebrow, backTo, actions, titleRef }: PageHeaderProps) {
    const doisPesos = typeof title !== 'string';

    return (
        <header className='flex w-full flex-row flex-wrap items-center gap-4 md:flex-nowrap md:gap-6'>
            {
                backTo &&
                <Link
                    to={backTo}
                    aria-label='Voltar'
                    className='grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-card transition-colors hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                >
                    <ArrowLeft size={22} aria-hidden />
                </Link>
            }
            <div className='flex min-w-0 flex-1 basis-60 flex-col gap-2'>
                {eyebrow && <RotuloNumerado>{eyebrow}</RotuloNumerado>}
                <h1
                    ref={titleRef}
                    tabIndex={titleRef ? -1 : undefined}
                    className={clsx(
                        'text-title-2 text-balance outline-none md:text-[2.5rem] md:leading-tight',
                        doisPesos ? 'font-light [&_strong]:font-extrabold' : 'font-semibold',
                    )}
                >
                    {title}
                </h1>
                {subtitle &&
                    <p className='text-body-l text-muted'>
                        {subtitle}
                    </p>}
            </div>
            {actions &&
                <div className='flex shrink-0 flex-row gap-3 md:self-end'>
                    {actions}
                </div>
            }
        </header>
    );
};

export default PageHeader;
