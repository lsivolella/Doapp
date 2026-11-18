import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as reservas from '@/services/reservas';
import type { Reserva } from '@/types/reserva';

import EntregarReserva from './EntregarReserva';

vi.mock('@/services/reservas');

const servico = vi.mocked(reservas);

function reserva(campos: Partial<Reserva> = {}): Reserva {
    return {
        id: 'r1', doacaoId: 'd1', doacaoTitulo: 'Berço', situacao: 'CONFIRMADA', receptorNome: 'Sophia',
        criadaEm: '2026-11-06T12:00:00Z', atualizadaEm: '2026-11-06T12:00:00Z', confirmadaEm: '2026-11-06T12:00:00Z',
        entregueEm: null, encerradaEm: null, conversaId: null, souDoador: true, souReceptor: false, ...campos,
    };
}

function abrir(url = '/reservas/r1/entregar?codigo=482913') {
    const router = createMemoryRouter([
        { path: '/reservas/:id/entregar', element: <EntregarReserva /> },
        { path: '/reservas/:id', element: <p>Tela do pedido</p> },
    ], { initialEntries: [url] });
    render(<RouterProvider router={router} />);
    return router;
}

describe('EntregarReserva', () => {
    beforeEach(() => vi.resetAllMocks());

    it('o QR escaneado abre com o código preenchido e um toque confirma', async () => {
        servico.buscarReserva.mockResolvedValue(reserva());
        servico.entregarComCodigo.mockResolvedValue(reserva({ situacao: 'ENTREGUE' }));
        const router = abrir();

        expect(await screen.findByRole('heading', { name: 'Entregar para Sophia' })).toBeInTheDocument();
        expect(screen.getByLabelText('Código de entrega')).toHaveValue('482 913');
        await userEvent.click(screen.getByRole('button', { name: 'Confirmar entrega' }));

        expect(servico.entregarComCodigo).toHaveBeenCalledWith('r1', '482913');
        expect(await screen.findByText('Tela do pedido')).toBeInTheDocument();
        expect(router.state.location.pathname).toBe('/reservas/r1');
    });

    it('quem não é o doador volta para a tela do pedido', async () => {
        servico.buscarReserva.mockResolvedValue(reserva({ souDoador: false, souReceptor: true }));
        abrir();

        expect(await screen.findByText('Tela do pedido')).toBeInTheDocument();
        expect(servico.entregarComCodigo).not.toHaveBeenCalled();
    });
});
