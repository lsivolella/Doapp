import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/services/api';
import * as combinacoes from '@/services/combinacoes';
import type { Reserva } from '@/types/reserva';

import SugestaoCard from './SugestaoCard';
import { sugestao } from './testes/dados';

vi.mock('@/services/combinacoes');

const servico = vi.mocked(combinacoes);

function abrir(aoRecusar = vi.fn()) {
    const router = createMemoryRouter(
        [
            { path: '/', element: <SugestaoCard sugestao={sugestao()} aoRecusar={aoRecusar} /> },
            { path: '/reservas/:id', element: <p>Tela do pedido</p> },
        ],
    );
    render(<RouterProvider router={router} />);
    return router;
}

describe('SugestaoCard', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('mostra a doação, o pedido atendido e a urgência', () => {
        abrir();

        expect(screen.getByRole('link', { name: 'Cachecol vermelho' })).toHaveAttribute('href', '/doacoes/d1');
        expect(screen.getByRole('link', { name: 'Roupas de frio para crianças' })).toHaveAttribute('href', '/pedidos/s1');
        expect(screen.getByText('Urgente')).toBeInTheDocument();
        expect(screen.getByText(/Centro, Belo Horizonte/)).toBeInTheDocument();
    });

    it('aceitar leva à página do pedido criado', async () => {
        servico.aceitarSugestao.mockResolvedValue({ id: 'r1' } as Reserva);
        const router = abrir();

        await userEvent.click(screen.getByRole('button', { name: 'Aceitar e pedir' }));

        expect(await screen.findByText('Tela do pedido')).toBeInTheDocument();
        expect(servico.aceitarSugestao).toHaveBeenCalledWith('c1');
        expect(router.state.location.pathname).toBe('/reservas/r1');
    });

    it('avisa quando a doação já não está disponível', async () => {
        servico.aceitarSugestao.mockRejectedValue(new ApiError(409, 'Esta doação não está mais disponível.'));
        abrir();

        await userEvent.click(screen.getByRole('button', { name: 'Aceitar e pedir' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Esta doação não está mais disponível.');
        expect(screen.getByRole('button', { name: 'Aceitar e pedir' })).toBeEnabled();
    });

    it('recusar pede confirmação antes', async () => {
        servico.recusarSugestao.mockResolvedValue(undefined);
        const aoRecusar = vi.fn();
        abrir(aoRecusar);

        await userEvent.click(screen.getByRole('button', { name: 'Recusar' }));
        const dialogo = screen.getByRole('dialog', { name: 'Recusar esta sugestão?' });
        expect(servico.recusarSugestao).not.toHaveBeenCalled();

        await userEvent.click(within(dialogo).getByRole('button', { name: 'Sim, recusar' }));

        await vi.waitFor(() => expect(aoRecusar).toHaveBeenCalledWith('c1'));
    });

    it('voltar fecha a confirmação sem recusar', async () => {
        abrir();

        await userEvent.click(screen.getByRole('button', { name: 'Recusar' }));
        await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(servico.recusarSugestao).not.toHaveBeenCalled();
    });
});
