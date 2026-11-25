import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import CampoCategoria from './CampoCategoria';

const CATEGORIAS = [
    { id: 'c1', nome: 'Brinquedos' },
    { id: 'c2', nome: 'Esportes e lazer' },
    { id: 'c3', nome: 'Outros' },
];

function Exemplo({ titulo }: { titulo: string }) {
    const [valor, setValor] = useState<string | null>(null);
    return <CampoCategoria categorias={CATEGORIAS} titulo={titulo} value={valor} onChange={setValor} />;
}

describe('CampoCategoria', () => {
    it('sugere a categoria pelo nome e escolhe com um toque, mostrando os exemplos', async () => {
        render(<Exemplo titulo='Bicicleta aro 20' />);

        await userEvent.click(screen.getByRole('button', { name: 'Esportes e lazer' }));

        expect(screen.getByRole('radio', { name: 'Esportes e lazer' })).toBeChecked();
        expect(screen.queryByRole('button', { name: 'Esportes e lazer' })).not.toBeInTheDocument();
        expect(screen.getByText(/Esportes e lazer: bicicletas, bolas/)).toBeInTheDocument();
    });

    it('sem nome reconhecido, só pede para escolher', () => {
        render(<Exemplo titulo='Coisa' />);

        expect(screen.getByText('Escolha a categoria principal.')).toBeInTheDocument();
        expect(screen.queryByText('Parece ser de')).not.toBeInTheDocument();
    });
});
