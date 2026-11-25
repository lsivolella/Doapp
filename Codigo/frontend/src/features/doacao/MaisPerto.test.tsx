import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { doacao } from '@/features/cadastro-doacao/testes/dados';

import MaisPerto from './MaisPerto';

vi.mock('@/hooks/useDoacoes', () => ({
    useDoacoes: () => ({
        doacoes: [
            doacao({ id: 'd1', titulo: 'Esta mesma doação', situacao: 'DISPONIVEL' }),
            doacao({ id: 'd2', titulo: 'Minha bicicleta', situacao: 'DISPONIVEL', souDoador: true }),
            doacao({ id: 'd3', titulo: 'Mesa de jantar', situacao: 'DISPONIVEL' }),
        ],
    }),
}));

describe('MaisPerto', () => {
    it('não recomenda a doação aberta nem as do próprio usuário', () => {
        render(<MemoryRouter><MaisPerto atualId='d1' /></MemoryRouter>);

        expect(screen.getByText('Mesa de jantar')).toBeInTheDocument();
        expect(screen.queryByText('Minha bicicleta')).not.toBeInTheDocument();
        expect(screen.queryByText('Esta mesma doação')).not.toBeInTheDocument();
    });
});
