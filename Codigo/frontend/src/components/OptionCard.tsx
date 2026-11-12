import clsx from 'clsx';
import { Check } from 'lucide-react';

interface OptionCardProps {
    type: 'radio' | 'checkbox';
    name: string;
    value: string;
    title: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

function OptionCard({ type, name, value, title, description, checked, onChange }: OptionCardProps) {
    return (
        <label
            className={clsx(
                'flex cursor-pointer items-start gap-3 rounded-card border-[1.5px] bg-surface p-4 transition',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent',
                checked ? 'border-foreground' : 'border-line hover:border-faint',
            )}
        >
            <input
                type={type}
                name={name}
                value={value}
                checked={checked}
                onChange={(evento) => onChange(evento.target.checked)}
                className='sr-only'
            />
            <span
                aria-hidden
                className={clsx(
                    'mt-0.5 flex size-5.5 shrink-0 items-center justify-center border-[1.5px] transition',
                    type === 'radio' ? 'rounded-full' : 'rounded-md',
                    checked ? 'border-foreground bg-foreground text-background' : 'border-faint bg-surface',
                )}
            >
                {checked && (type === 'radio' ? <span className='size-2 rounded-full bg-surface' /> : <Check size={14} strokeWidth={3} />)}
            </span>
            <span className='flex flex-col gap-1.5'>
                <span className='text-card-title'>{title}</span>
                {description && <span className='text-caption text-muted'>{description}</span>}
            </span>
        </label>
    );
}

export default OptionCard;
