import clsx from 'clsx';

/** Ids da dica e do erro de um campo, e o valor de `aria-describedby` que aponta para eles. */
export function fieldDescriptionIds(id: string, { hint, error }: { hint?: string; error?: string }) {
    const ids = { hint: `${id}-dica`, error: `${id}-erro` };
    return {
        ...ids,
        describedBy: clsx(hint && ids.hint, error && ids.error) || undefined,
    };
}

/** Classes comuns de inputs e áreas de texto, com destaque quando há erro. */
export function inputClasses(error?: string, className?: string) {
    return clsx(
        'min-h-13 w-full rounded-2xl border-[1.5px] bg-surface px-4 py-3 text-body-l text-foreground placeholder:text-faint',
        'transition-colors focus:border-foreground focus:outline-2 focus:outline-offset-2 focus:outline-accent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error ? 'border-danger bg-danger-soft/40' : 'border-line hover:border-faint',
        className,
    );
}
