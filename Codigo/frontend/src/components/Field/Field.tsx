import type { ReactNode } from 'react';

import { fieldDescriptionIds } from './fieldIds';

interface FieldProps {
    id: string;
    label: string;
    optional?: boolean;
    hint?: string;
    counter?: string;
    action?: ReactNode;
    error?: string;
    children: ReactNode;
}

function Field({ id, label, optional, hint, counter, action, error, children }: FieldProps) {
    const ids = fieldDescriptionIds(id, { hint, error });

    return (
        <div className='flex flex-col gap-2'>
            <div className='flex items-baseline justify-between gap-3'>
                <label htmlFor={id} className='text-subtitle'>
                    {label}
                    {optional && <span className='text-body text-muted'> (opcional)</span>}
                </label>
                {counter && <span className='text-caption text-muted tabular-nums'>{counter}</span>}
                {action}
            </div>
            {hint && <p id={ids.hint} className='text-caption leading-snug text-muted'>{hint}</p>}
            {children}
            {error && <p id={ids.error} className='text-caption-medium leading-snug text-danger'>{error}</p>}
        </div>
    );
}

export default Field;
