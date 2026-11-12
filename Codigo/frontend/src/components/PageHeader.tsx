import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    backTo?: string;
    actions?: ReactNode;
}

function PageHeader({ title, subtitle, backTo, actions }: PageHeaderProps) {
    return (
        <header className='flex w-full flex-row items-center gap-4 md:gap-6'>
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
            <div className='flex min-w-0 flex-1 flex-col gap-2'>
                <h1 className='text-title-2 font-semibold md:text-[2.5rem] md:leading-tight'>{title}</h1>
                {subtitle &&
                    <p className='text-body-l text-muted'>
                        {subtitle}
                    </p>}
            </div>
            {actions &&
                <div className='flex flex-row gap-3 shrink-0'>
                    {actions}
                </div>
            }
        </header>
    );
};

export default PageHeader;