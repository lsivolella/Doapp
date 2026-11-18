import clsx from 'clsx';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { buttonClasses } from '@/components/Button/buttonStyles';

import { linkCompartilhavel, linkWhatsApp, textoCompartilhado, type ItemCompartilhado } from './mensagem';

interface BotaoCompartilharProps {
    item: ItemCompartilhado;
    variante?: 'discreto' | 'botao';
}

const OPCAO = clsx(
    'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-label transition-colors',
    'hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
);

function BotaoCompartilhar({ item, variante = 'discreto' }: BotaoCompartilharProps) {
    const [aberto, setAberto] = useState(false);
    const [copiado, setCopiado] = useState(false);
    const menuId = useId();
    const raiz = useRef<HTMLDivElement>(null);
    const temCompartilhamentoNativo = typeof navigator.share === 'function';

    useEffect(() => {
        if (!aberto) return;
        function fecharFora(evento: MouseEvent) {
            if (!raiz.current?.contains(evento.target as Node)) setAberto(false);
        }
        function fecharEsc(evento: KeyboardEvent) {
            if (evento.key === 'Escape') setAberto(false);
        }
        document.addEventListener('mousedown', fecharFora);
        document.addEventListener('keydown', fecharEsc);
        return () => {
            document.removeEventListener('mousedown', fecharFora);
            document.removeEventListener('keydown', fecharEsc);
        };
    }, [aberto]);

    async function compartilhar() {
        if (temCompartilhamentoNativo) {
            await navigator.share({ title: item.titulo, text: textoCompartilhado(item), url: linkCompartilhavel(item) })
                .catch(() => undefined);
            return;
        }
        setAberto((atual) => !atual);
    }

    async function copiar() {
        await navigator.clipboard?.writeText(linkCompartilhavel(item)).catch(() => undefined);
        setCopiado(true);
        setAberto(false);
        window.setTimeout(() => setCopiado(false), 2500);
    }

    return (
        <div ref={raiz} className='relative'>
            <button
                type='button'
                onClick={compartilhar}
                aria-expanded={temCompartilhamentoNativo ? undefined : aberto}
                aria-controls={aberto ? menuId : undefined}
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
            {aberto && (
                <div
                    id={menuId}
                    role='group'
                    aria-label='Compartilhar'
                    className='absolute right-0 z-20 mt-2 flex w-64 flex-col gap-1 rounded-card bg-surface p-2 shadow-card'
                >
                    <a
                        href={linkWhatsApp(item)}
                        target='_blank'
                        rel='noopener noreferrer'
                        onClick={() => setAberto(false)}
                        className={OPCAO}
                    >
                        <MessageCircle size={18} className='shrink-0 text-sage' aria-hidden />
                        Enviar no WhatsApp
                    </a>
                    <button type='button' onClick={copiar} className={OPCAO}>
                        <Copy size={18} className='shrink-0' aria-hidden />
                        Copiar link
                    </button>
                </div>
            )}
        </div>
    );
}

export default BotaoCompartilhar;
