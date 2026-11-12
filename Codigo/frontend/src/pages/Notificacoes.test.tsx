import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as notificacoes from '@/services/notificacoes';
import type { Notificacao } from '@/types/notificacao';

import Notificacoes from './Notificacoes';

vi.mock('@/services/notificacoes');

const servico = vi.mocked(notificacoes);

function notificacao(campos: Partial<Notificacao> = {}): Notificacao {
    return {
        id: 'n1',
        tipo: 'STATUS',
        mensagem: 'Seu pedido de “Cachecol” foi confirmado!',
        link: '/reservas/r1',
        fotoUrl: null,
        dataHora: '2026-11-06T12:00:00Z',
        lida: false,
        ...campos,
    };
}

function abrir() {
    const router = createMemoryRouter(
        [
            { path: '/notificacoes', element: <Notificacoes /> },
            { path: '/reservas/:id', element: <p>Tela do pedido</p> },
            { path: '/pedidos/:id', element: <p>Sugestões do pedido</p> },
        ],
        { initialEntries: ['/notificacoes'] },
    );
    render(<RouterProvider router={router} />);
    return router;
}

describe('Notificacoes', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('destaca as não lidas', async () => {
        servico.listarNotificacoes.mockResolvedValue([
            notificacao(),
            notificacao({ id: 'n2', mensagem: 'Alguém pediu “Casaco”.', lida: true }),
        ]);
        abrir();

        expect(await screen.findByRole('button', { name: /Não lida:\s*Seu pedido/ })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^Alguém pediu/ })).toBeInTheDocument();
    });

    it('sugestão de doação tem ícone próprio e leva ao pedido', async () => {
        servico.listarNotificacoes.mockResolvedValue([notificacao({
            tipo: 'COMBINACAO',
            mensagem: 'Encontramos “Cachecol” para o seu pedido “Roupas de frio”.',
            link: '/pedidos/s1',
        })]);
        servico.marcarComoLida.mockResolvedValue(notificacao({ lida: true }));
        abrir();

        const botao = await screen.findByRole('button', { name: /Encontramos/ });
        expect(botao.querySelector('.lucide-sparkles')).not.toBeNull();
        await userEvent.click(botao);

        expect(await screen.findByText('Sugestões do pedido')).toBeInTheDocument();
    });

    it('abrir uma notificação a marca como lida e leva ao item', async () => {
        servico.listarNotificacoes.mockResolvedValue([notificacao()]);
        servico.marcarComoLida.mockResolvedValue(notificacao({ lida: true }));
        const router = abrir();

        await userEvent.click(await screen.findByRole('button', { name: /Seu pedido/ }));

        expect(servico.marcarComoLida).toHaveBeenCalledWith('n1');
        expect(await screen.findByText('Tela do pedido')).toBeInTheDocument();
        expect(router.state.location.pathname).toBe('/reservas/r1');
    });

    it('marca todas como lidas', async () => {
        servico.listarNotificacoes.mockResolvedValue([notificacao(), notificacao({ id: 'n2' })]);
        servico.marcarTodasComoLidas.mockResolvedValue(undefined);
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Marcar todas como lidas' }));

        expect(servico.marcarTodasComoLidas).toHaveBeenCalledOnce();
        expect(screen.queryByText('Não lida:')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Marcar todas como lidas' })).not.toBeInTheDocument();
    });

    it('mostra a foto do item quando a notificação tem uma', async () => {
        servico.listarNotificacoes.mockResolvedValue([
            notificacao({ fotoUrl: '/api/fotos/d1/f1.jpg' }),
            notificacao({ id: 'n2', fotoUrl: null }),
        ]);
        abrir();

        await screen.findAllByRole('button', { name: /Seu pedido/ });
        const fotos = document.querySelectorAll('img');
        expect(fotos).toHaveLength(1);
        expect(fotos[0]).toHaveAttribute('src', '/api/fotos/d1/f1.jpg');
    });

    it('sem notificações mostra uma mensagem', async () => {
        servico.listarNotificacoes.mockResolvedValue([]);
        abrir();

        expect(await screen.findByText('Você ainda não tem notificações.')).toBeInTheDocument();
    });
});
