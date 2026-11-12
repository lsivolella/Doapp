import clsx from 'clsx';
import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

function SearchBar({ className }: { className?: string }) {
    const navigate = useNavigate();
    const [parametros] = useSearchParams();
    const [texto, setTexto] = useState(parametros.get('q') ?? '');

    function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const termo = texto.trim();
        if (!termo) return;
        navigate(`/buscar?${new URLSearchParams({ q: termo })}`);
    }

    return (
        <form
            role='search'
            aria-label='Doações e pedidos'
            onSubmit={enviar}
            className={clsx(
                'flex h-12 min-w-0 items-center gap-3 rounded-full bg-background px-5 transition-colors',
                'hover:bg-surface-soft focus-within:bg-surface focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent',
                className,
            )}
        >
            <Search size={20} className='shrink-0 text-muted' aria-hidden />
            <label htmlFor='busca-cabecalho' className='sr-only'>Pesquisar</label>
            <input
                id='busca-cabecalho'
                type='search'
                name='q'
                enterKeyHint='search'
                autoComplete='off'
                maxLength={100}
                placeholder='Buscar doações e pedidos'
                value={texto}
                onChange={(evento) => setTexto(evento.target.value)}
                className='min-w-0 flex-1 bg-transparent text-body-l text-foreground outline-none placeholder:text-faint'
            />
        </form>
    );
}

export default SearchBar;
