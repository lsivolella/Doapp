import { Sparkles } from 'lucide-react';

import ChipGroup from '@/components/ChipGroup';
import type { Categoria } from '@/services/categorias';

import { exemplosDaCategoria, sugerirCategoria } from './exemplos';

interface CampoCategoriaProps {
    categorias: Categoria[];
    value: string | null;
    onChange: (categoriaId: string) => void;
    /** Nome do item ou título do pedido, usado para sugerir a categoria. */
    titulo: string;
    error?: string;
}

/**
 * Lista de categorias com exemplos do que entra em cada uma e, enquanto nada
 * foi escolhido, um atalho para a categoria sugerida pelo nome do item.
 */
function CampoCategoria({ categorias, value, onChange, titulo, error }: CampoCategoriaProps) {
    const escolhida = categorias.find((categoria) => categoria.id === value);
    const sugerida = value ? undefined : sugerirCategoria(titulo, categorias);
    const exemplos = exemplosDaCategoria(escolhida?.nome);

    return (
        <div className='flex flex-col gap-2'>
            <ChipGroup
                legend='Categoria'
                hint={escolhida && exemplos ? `${escolhida.nome}: ${exemplos}.` : 'Escolha a categoria principal.'}
                name='categoria'
                options={categorias.map((categoria) => ({ value: categoria.id, label: categoria.nome }))}
                value={value}
                onChange={onChange}
                error={error}
            />
            {sugerida && (
                <p className='flex flex-wrap items-center gap-2 text-caption text-muted'>
                    <Sparkles size={16} className='text-accent' aria-hidden />
                    Parece ser de
                    <button
                        type='button'
                        onClick={() => onChange(sugerida.id)}
                        className='rounded-full bg-highlight-soft px-3 py-1 text-label text-foreground hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                    >
                        {sugerida.nome}
                    </button>
                </p>
            )}
        </div>
    );
}

export default CampoCategoria;
