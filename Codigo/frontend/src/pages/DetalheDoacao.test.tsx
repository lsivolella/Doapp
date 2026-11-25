import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { doacao } from '@/features/cadastro-doacao/testes/dados';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import { ApiError } from '@/services/api';
import * as doacoes from '@/services/doacoes';
import * as reservas from '@/services/reservas';
import type { Doacao } from '@/types/doacao';
import type { Reserva } from '@/types/reserva';

import DetalheDoacao from './DetalheDoacao';

vi.mock('@/services/doacoes');
vi.mock('@/services/reservas');
vi.mock('@/features/autenticacao/useAutenticacao');

const servicoDoacoes = vi.mocked(doacoes);
const servicoReservas = vi.mocked(reservas);

function publicada(campos: Partial<Doacao> = {}) {
    return doacao({ titulo: 'Cachecol vermelho', situacao: 'DISPONIVEL', ...campos });
}

function pedido(campos: Partial<Reserva> = {}): Reserva {
    return {
        id: 'r1',
        doacaoId: 'd1',
        doacaoTitulo: 'Cachecol vermelho',
        situacao: 'PENDENTE',
        receptorNome: 'Maria',
        criadaEm: '2026-11-06T12:00:00Z',
        atualizadaEm: '2026-11-06T12:00:00Z',
        confirmadaEm: null,
        entregueEm: null,
        encerradaEm: null,
        conversaId: null,
        souDoador: true,
        souReceptor: false,
        ...campos,
    };
}

function entrarComo(situacao: 'logado' | 'visitante') {
    vi.mocked(useAutenticacao).mockReturnValue({ situacao } as ReturnType<typeof useAutenticacao>);
}

function abrir() {
    const router = createMemoryRouter(
        [
            { path: '/doacoes/:id', element: <DetalheDoacao /> },
            { path: '/entrar', element: <p>Tela de entrada</p> },
            { path: '/reservas/:id', element: <p>Tela do pedido</p> },
        ],
        { initialEntries: ['/doacoes/d1'] },
    );
    render(<RouterProvider router={router} />);
    return router;
}

describe('DetalheDoacao', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servicoDoacoes.listarDoacoes.mockResolvedValue([]);
        entrarComo('logado');
    });

    it('mostra o status da doação e o botão de pedir', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada());
        abrir();

        expect(await screen.findByText('Status: Disponível')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Quero este item' })).toBeEnabled();
    });

    it('mostra o botão de interesse logo abaixo do título, antes de quem doa e da condição', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada({ doadorNome: 'Maria' }));
        abrir();

        const botao = await screen.findByRole('button', { name: 'Quero este item' });
        const quemDoa = screen.getByRole('region', { name: 'Quem doa' });
        expect(botao.compareDocumentPosition(quemDoa) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('o receptor pede o item e a página passa a mostrar o pedido dele', async () => {
        servicoDoacoes.buscarDoacao
            .mockResolvedValueOnce(publicada())
            .mockResolvedValueOnce(publicada({ minhaReserva: { id: 'r1', situacao: 'PENDENTE' } }));
        servicoReservas.pedirItem.mockResolvedValue(pedido({ souDoador: false, souReceptor: true, receptorNome: null }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Quero este item' }));

        expect(servicoReservas.pedirItem).toHaveBeenCalledWith('d1');
        expect(await screen.findByText(/Interesse registrado/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Acompanhar' })).toHaveAttribute('href', '/reservas/r1');
        expect(screen.queryByRole('button', { name: 'Quero este item' })).not.toBeInTheDocument();
    });

    it('mostra o erro da API quando o pedido não pode ser feito', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada());
        servicoReservas.pedirItem.mockRejectedValue(new ApiError(409, 'Esta doação não está mais disponível.'));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Quero este item' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Esta doação não está mais disponível.');
    });

    it('o visitante é levado ao login e volta para a doação', async () => {
        entrarComo('visitante');
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada());
        const router = abrir();

        await userEvent.click(await screen.findByRole('link', { name: 'Entre para demonstrar interesse' }));

        expect(router.state.location.pathname).toBe('/entrar');
        expect(router.state.location.state).toEqual({ de: '/doacoes/d1' });
        expect(servicoReservas.pedirItem).not.toHaveBeenCalled();
    });

    it('doação reservada para outra pessoa não aceita pedidos', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada({ situacao: 'RESERVADA' }));
        abrir();

        expect(await screen.findByText('Status: Reservada')).toBeInTheDocument();
        expect(screen.getByText('Este item foi reservado para outra pessoa.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Quero este item' })).not.toBeInTheDocument();
    });

    it('quem teve a reserva confirmada vê o aviso e o link do pedido', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(
            publicada({ situacao: 'RESERVADA', minhaReserva: { id: 'r1', situacao: 'CONFIRMADA' } }),
        );
        abrir();

        expect(await screen.findByText('O doador reservou este item para você.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Acompanhar' })).toBeInTheDocument();
    });

    it('o doador vê quantos pedidos tem e a lista com o primeiro nome de cada receptor', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada({ souDoador: true, totalPedidos: 2 }));
        servicoReservas.listarPedidosDaDoacao.mockResolvedValue([
            pedido({ id: 'r1', receptorNome: 'Maria' }),
            pedido({ id: 'r2', receptorNome: 'João' }),
        ]);
        abrir();

        expect(await screen.findByText('2 pessoas querem este item.')).toBeInTheDocument();
        const lista = await screen.findByRole('region', { name: 'Interessados' });
        expect(within(lista).getByText('Maria')).toBeInTheDocument();
        expect(within(lista).getByText('João')).toBeInTheDocument();
        expect(within(lista).getAllByRole('link', { name: 'Ver detalhes' })[0]).toHaveAttribute('href', '/reservas/r1');
        expect(screen.queryByRole('button', { name: 'Quero este item' })).not.toBeInTheDocument();
    });

    it('quem não é o doador não pede a lista de pedidos', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada());
        abrir();

        await screen.findByText('Status: Disponível');

        expect(servicoReservas.listarPedidosDaDoacao).not.toHaveBeenCalled();
        expect(screen.queryByRole('region', { name: 'Interessados' })).not.toBeInTheDocument();
    });

    it('doação entregue mostra o status final', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(publicada({ situacao: 'ENTREGUE' }));
        abrir();

        expect(await screen.findByText('Status: Entregue')).toBeInTheDocument();
        expect(screen.getByText('Este item já foi entregue.')).toBeInTheDocument();
    });
});
