import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import NavButton from './NavButton';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    backTo?: string;
    actions?: ReactNode;
}

function PageHeader({ title, subtitle, backTo, actions }: PageHeaderProps) {
    return (
        <header className='flex flex-row gap-10 items-center w-full'>
            {
                backTo &&
                <NavButton
                    className='shrink-0'
                    icon={<ArrowLeft size={28} className='text-foreground font-semibold' />}
                    to={backTo}
                />
            }
            <div className='flex flex-1 flex-col gap-2'>
                <h1 className='text-title-1'>{title}</h1>
                {subtitle &&
                    <p className='text-body leading-snug text-muted'>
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