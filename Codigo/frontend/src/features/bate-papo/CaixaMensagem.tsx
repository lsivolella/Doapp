import { SendHorizontal } from 'lucide-react';
import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';

import { TAMANHO_MAXIMO_MENSAGEM } from '@/types/conversa';

interface CaixaMensagemProps {
    /** Envia o texto; se der erro, a mensagem fica na caixa para tentar de novo. */
    enviar: (conteudo: string) => Promise<void>;
    /** Sugestões para a primeira mensagem, que preenchem a caixa ao tocar. */
    sugestoes?: string[];
}

/** Campo de mensagem do bate-papo. Enter envia; Shift+Enter quebra a linha. */
function CaixaMensagem({ enviar, sugestoes = [] }: CaixaMensagemProps) {
    const [texto, setTexto] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const idErro = useId();
    const restantes = TAMANHO_MAXIMO_MENSAGEM - texto.length;
    const vazio = texto.trim().length === 0;

    async function submeter(evento?: FormEvent) {
        evento?.preventDefault();
        if (vazio || enviando || restantes < 0) return;
        setEnviando(true);
        setErro(null);
        try {
            await enviar(texto.trim());
            setTexto('');
        } catch (e) {
            setErro(e instanceof Error ? e.message : 'Não foi possível enviar. Tente de novo.');
        } finally {
            setEnviando(false);
        }
    }

    function aoTeclar(evento: KeyboardEvent<HTMLTextAreaElement>) {
        if (evento.key === 'Enter' && !evento.shiftKey && !evento.nativeEvent.isComposing) {
            evento.preventDefault();
            void submeter();
        }
    }

    return (
        <form onSubmit={submeter} className='flex flex-col gap-2'>
            {sugestoes.length > 0 && texto.length === 0 && (
                <div className='flex gap-2 overflow-x-auto pb-1' aria-label='Sugestões de mensagem'>
                    {sugestoes.map((sugestao) => (
                        <button
                            key={sugestao}
                            type='button'
                            onClick={() => setTexto(sugestao)}
                            className='shrink-0 rounded-full border border-border/20 bg-surface px-3.5 py-2 text-label hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                        >
                            {sugestao}
                        </button>
                    ))}
                </div>
            )}
            <div className='flex items-end gap-2'>
                <label className='sr-only' htmlFor={`${idErro}-campo`}>Mensagem</label>
                <textarea
                    id={`${idErro}-campo`}
                    value={texto}
                    onChange={(evento) => setTexto(evento.target.value)}
                    onKeyDown={aoTeclar}
                    rows={1}
                    maxLength={TAMANHO_MAXIMO_MENSAGEM}
                    placeholder='Escreva uma mensagem'
                    aria-invalid={erro ? true : undefined}
                    aria-describedby={erro ? idErro : undefined}
                    className='field-sizing-content max-h-36 min-h-12 flex-1 resize-none rounded-3xl border border-border/25 bg-surface px-4 py-3 text-body-l leading-snug placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent'
                />
                <button
                    type='submit'
                    disabled={vazio || enviando}
                    aria-label='Enviar mensagem'
                    className='grid size-12 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground shadow-sm transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50'
                >
                    <SendHorizontal size={20} aria-hidden />
                </button>
            </div>
            {restantes <= 100 && (
                <p className='px-4 text-caption text-muted' aria-live='polite'>
                    {restantes === 1 ? 'Resta 1 caractere' : `Restam ${restantes} caracteres`}
                </p>
            )}
            {erro && <p id={idErro} role='alert' className='px-4 text-caption text-danger'>{erro}</p>}
        </form>
    );
}

export default CaixaMensagem;
