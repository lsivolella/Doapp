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
        <header className='flex flex-row gap-3'>
            {backTo && <NavButton icon={<ArrowLeft />} to={backTo} />}
            <div>
                <h1>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
            </div>
            {actions && <div>{actions}</div>}

        </header>
    );
};

export default PageHeader;