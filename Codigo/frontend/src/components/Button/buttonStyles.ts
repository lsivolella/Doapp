import clsx from 'clsx';

export type ButtonVariant = 'primary' | 'dark' | 'secondary' | 'outline' | 'link';

// Botões em pílula com 52 px de altura: área de toque confortável para quem tem pouca familiaridade digital.
const PILULA = 'min-h-13 rounded-full px-6';

const variantes: Record<ButtonVariant, string> = {
    /** Ação principal da tela. */
    primary: `${PILULA} bg-accent text-accent-foreground hover:brightness-95`,
    /** Ação forte em fundos claros, como "Criar conta". */
    dark: `${PILULA} bg-foreground text-background hover:bg-foreground/90`,
    /** Ação secundária discreta, como "Salvar rascunho". */
    secondary: `${PILULA} bg-surface-soft text-foreground hover:bg-line`,
    outline: `${PILULA} border-[1.5px] border-foreground text-foreground hover:bg-surface`,
    link: 'text-link underline underline-offset-4 hover:text-accent',
};

/**
 * Classes de botão, para usar também em links (`<Link className={buttonClasses('primary')}>`).
 */
export function buttonClasses(variant: ButtonVariant = 'primary', className?: string) {
    return clsx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap text-button transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variantes[variant],
        className,
    );
}
