import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { sugestao } from '@/features/combinacao/testes/dados';
import { ApiError } from '@/services/api';
import * as combinacoes from '@/services/combinacoes';

import Sugestoes from './Sugestoes';

vi.mock('@/services/combinacoes');

const servico = vi.mocked(combinacoes);

function abrir() {
    const router = createMemoryRouter([{ path: '/sugestoes', element: <Sugestoes /> }], { initialEntries: ['/sugestoes'] });
    render(<RouterProvider router={router} />);
}

describe('Sugestoes', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('lista na ordem da API, com os urgentes primeiro', async () => {
        servico.listarSugestoes.mockResolvedValue([
            sugestao(),
            sugestao({ id: 'c2', pedido: { id: 's2', titulo: 'Livros escolares', urgencia: 'BAIXA' } }),
        ]);
        abrir();

        const itens = await screen.findAllByRole('listitem');
        expect(within(itens[0]).getByText('Urgente')).toBeInTheDocument();
        expect(within(itens[1]).getByText('Sem pressa')).toBeInTheDocument();
        expect(servico.listarSugestoes).toHaveBeenCalledWith(undefined);
    });

    it('recusar tira a sugestão da lista', async () => {
        servico.listarSugestoes.mockResolvedValue([sugestao()]);
        servico.recusarSugestao.mockResolvedValue(undefined);
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Recusar' }));
        await userEvent.click(screen.getByRole('button', { name: 'Sim, recusar' }));

        expect(await screen.findByText(/Ainda não temos sugestões/)).toBeInTheDocument();
    });

    it('explica quando não há sugestões', async () => {
        servico.listarSugestoes.mockResolvedValue([]);
        abrir();

        expect(await screen.findByText(/Ainda não temos sugestões/)).toBeInTheDocument();
    });

    it('mostra o erro da API', async () => {
        servico.listarSugestoes.mockRejectedValue(new ApiError(500, 'Erro no servidor.'));
        abrir();

        expect(await screen.findByRole('alert')).toHaveTextContent('Erro no servidor.');
    });
});
