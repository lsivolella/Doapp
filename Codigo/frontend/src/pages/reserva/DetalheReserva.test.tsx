import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/services/api';
import * as conversas from '@/services/conversas';
import * as reservas from '@/services/reservas';
import type { Conversa } from '@/types/conversa';
import type { Reserva } from '@/types/reserva';

import DetalheReserva from './DetalheReserva';

vi.mock('@/services/reservas');
vi.mock('@/services/conversas');
vi.mock('@/features/autenticacao/useAutenticacao', () => ({ useAutenticacao: () => ({ situacao: 'logado' }) }));

const servico = vi.mocked(reservas);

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

function comoReceptor(campos: Partial<Reserva> = {}) {
    return pedido({ souDoador: false, souReceptor: true, receptorNome: null, ...campos });
}

function abrir() {
    const router = createMemoryRouter([
        { path: '/reservas/:id', element: <DetalheReserva /> },
        { path: '/bate-papo/:id', element: <p>Tela da conversa</p> },
    ], {
        initialEntries: ['/reservas/r1'],
    });
    render(<RouterProvider router={router} />);
}

describe('DetalheReserva', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('o doador vê o nome de quem pediu e confirma a reserva depois de uma confirmação', async () => {
        servico.buscarReserva.mockResolvedValue(pedido());
        servico.confirmarReserva.mockResolvedValue(pedido({ situacao: 'CONFIRMADA' }));
        abrir();

        expect(await screen.findByText('Maria')).toBeInTheDocument();
        expect(screen.getByText('Aguardando resposta')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Confirmar reserva' }));
        const dialogo = screen.getByRole('dialog', { name: 'Reservar o item para esta pessoa?' });
        expect(servico.confirmarReserva).not.toHaveBeenCalled();

        await userEvent.click(within(dialogo).getByRole('button', { name: 'Sim, confirmar reserva' }));

        expect(await screen.findByText('Reserva confirmada')).toBeInTheDocument();
        expect(servico.confirmarReserva).toHaveBeenCalledWith('r1');
        expect(screen.getByRole('button', { name: 'Desfazer reserva' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Confirmar reserva' })).not.toBeInTheDocument();
    });

    it('o doador desfaz uma reserva confirmada', async () => {
        servico.buscarReserva.mockResolvedValue(pedido({ situacao: 'CONFIRMADA' }));
        servico.revogarReserva.mockResolvedValue(pedido({ situacao: 'REVOGADA' }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Desfazer reserva' }));
        await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sim, desfazer reserva' }));

        expect(await screen.findByText('Reserva desfeita')).toBeInTheDocument();
        expect(servico.revogarReserva).toHaveBeenCalledWith('r1');
    });

    it('o receptor não vê o próprio nome nem ações do doador, e cancela o pedido pendente', async () => {
        servico.buscarReserva.mockResolvedValue(comoReceptor());
        servico.cancelarReserva.mockResolvedValue(comoReceptor({ situacao: 'CANCELADA' }));
        abrir();

        expect(await screen.findByText(/Agora é só aguardar a resposta do doador/)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Confirmar reserva' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Já recebi o item' })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Desistir do item' }));
        await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sim, cancelar' }));

        expect(await screen.findByText('Você desistiu deste item.')).toBeInTheDocument();
        expect(servico.cancelarReserva).toHaveBeenCalledWith('r1');
        expect(screen.queryByRole('button', { name: 'Desistir do item' })).not.toBeInTheDocument();
    });

    it('o receptor confirma que recebeu o item', async () => {
        servico.buscarReserva.mockResolvedValue(comoReceptor({ situacao: 'CONFIRMADA' }));
        servico.receberReserva.mockResolvedValue(comoReceptor({ situacao: 'ENTREGUE' }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Já recebi o item' }));
        await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sim, recebi' }));

        expect(await screen.findByText('Você confirmou que recebeu o item. A doação está concluída.')).toBeInTheDocument();
        expect(servico.receberReserva).toHaveBeenCalledWith('r1');
        expect(screen.queryByRole('button', { name: 'Já recebi o item' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Cancelar reserva' })).not.toBeInTheDocument();
    });

    it('mostra o erro da API dentro da confirmação e mantém o pedido como estava', async () => {
        servico.buscarReserva.mockResolvedValue(pedido());
        servico.confirmarReserva.mockRejectedValue(new ApiError(409, 'Esta doação já está reservada ou não está mais disponível.'));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Confirmar reserva' }));
        await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sim, confirmar reserva' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Esta doação já está reservada');
        expect(screen.getByText('Aguardando resposta')).toBeInTheDocument();
    });

    it('o receptor com reserva confirmada vê o QR code e os números do código', async () => {
        servico.buscarReserva.mockResolvedValue(comoReceptor({ situacao: 'CONFIRMADA', codigoEntrega: '482913' }));
        abrir();

        expect(await screen.findByRole('heading', { name: 'Código de entrega' })).toBeInTheDocument();
        expect(screen.getByText('482 913')).toBeInTheDocument();
        expect(await screen.findByRole('img', { name: 'QR code de entrega' })).toBeInTheDocument();
    });

    it('o doador confirma a entrega digitando o código', async () => {
        servico.buscarReserva.mockResolvedValue(pedido({ situacao: 'CONFIRMADA' }));
        servico.entregarComCodigo.mockResolvedValue(pedido({ situacao: 'ENTREGUE', confirmacaoEntrega: 'CODIGO' }));
        abrir();

        await userEvent.type(await screen.findByLabelText('Código de entrega'), '482913');
        await userEvent.click(screen.getByRole('button', { name: 'Confirmar entrega' }));

        expect(servico.entregarComCodigo).toHaveBeenCalledWith('r1', '482913');
        expect(await screen.findByText(/Você entregou o item em mãos para Maria, com o código/)).toBeInTheDocument();
        expect(screen.getByText('Entregue em mãos')).toBeInTheDocument();
    });

    it('código errado mostra o aviso no campo', async () => {
        servico.buscarReserva.mockResolvedValue(pedido({ situacao: 'CONFIRMADA' }));
        servico.entregarComCodigo.mockRejectedValue(new ApiError(400, 'Dados inválidos.', [
            { campo: 'codigo', mensagem: 'O código não confere. Peça para a pessoa mostrar o código de novo.' },
        ]));
        abrir();

        await userEvent.type(await screen.findByLabelText('Código de entrega'), '000000');
        await userEvent.click(screen.getByRole('button', { name: 'Confirmar entrega' }));

        expect(await screen.findByText(/O código não confere/)).toBeInTheDocument();
    });

    it('pedido encerrado não tem ações', async () => {
        servico.buscarReserva.mockResolvedValue(comoReceptor({ situacao: 'ENCERRADA' }));
        abrir();

        expect(await screen.findByText('Item reservado para outra pessoa')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver a doação' })).toHaveAttribute('href', '/doacoes/d1');
    });

    it('mostra o erro se o pedido não existir', async () => {
        servico.buscarReserva.mockRejectedValue(new ApiError(404, 'Pedido não encontrado.'));
        abrir();

        expect(await screen.findByRole('alert')).toHaveTextContent('Não encontramos esta reserva');
    });

    it('doador e receptor abrem a conversa sobre o pedido', async () => {
        servico.buscarReserva.mockResolvedValue(pedido());
        vi.mocked(conversas).iniciarConversa.mockResolvedValue({ id: 'c1' } as Conversa);
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Conversar com Maria' }));

        expect(vi.mocked(conversas).iniciarConversa).toHaveBeenCalledWith({ reservaId: 'r1' });
        expect(await screen.findByText('Tela da conversa')).toBeInTheDocument();
    });
});
