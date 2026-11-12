import clsx from 'clsx';
import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';

import { buttonClasses } from '@/components/Button/buttonStyles';

interface BotaoCompartilharProps {
    titulo: string;
    caminho?: string;
    variante?: 'discreto' | 'botao';
}

function BotaoCompartilhar({ titulo, caminho, variante = 'discreto' }: BotaoCompartilharProps) {
    const [copiado, setCopiado] = useState(false);

    async function compartilhar() {
        const url = caminho ? new URL(caminho, window.location.origin).href : window.location.href;
        if (navigator.share) {
            await navigator.share({ title: titulo, text: `Olha esta doação no Doapp: ${titulo}`, url }).catch(() => undefined);
            return;
        }
        await navigator.clipboard?.writeText(url).catch(() => undefined);
        setCopiado(true);
        window.setTimeout(() => setCopiado(false), 2500);
    }

    return (
        <button
            type='button'
            onClick={compartilhar}
            className={variante === 'botao'
                ? buttonClasses('secondary')
                : clsx(
                    'inline-flex min-h-10 items-center gap-2 rounded-full bg-surface px-4 text-label shadow-card transition-colors',
                    'hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                )}
        >
            {copiado ? <Check size={16} className='text-sage' aria-hidden /> : <Share2 size={16} aria-hidden />}
            <span aria-live='polite'>{copiado ? 'Link copiado' : 'Compartilhar'}</span>
        </button>
    );
}

export default BotaoCompartilhar;
