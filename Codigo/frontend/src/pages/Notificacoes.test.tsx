import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as notificacoes from '@/services/notificacoes';
import type { Notificacao } from '@/types/notificacao';

import Notificacoes from './Notificacoes';

vi.mock('@/services/notificacoes');
vi.mock('@/features/conta/LayoutConta', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));

const servico = vi.mocked(notificacoes);

function notificacao(campos: Partial<Notificacao> = {}): Notificacao {
    return {
        id: 'n1',
        tipo: 'STATUS',
        titulo: 'Seu pedido de “Cachecol” foi confirmado',
        mensagem: 'Agora é só combinar a entrega.',
        link: '/reservas/r1',
        fotoUrl: null,
        dataHora: new Date().toISOString(),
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

    it('mostra título e texto, e destaca as não lidas', async () => {
        servico.listarNotificacoes.mockResolvedValue([
            notificacao(),
            notificacao({ id: 'n2', titulo: 'Alguém pediu “Casaco”', mensagem: 'Responda logo.', link: '/doacoes/d1', lida: true }),
        ]);
        abrir();

        expect((await screen.findByText(/Não lida:/)).parentElement).toHaveTextContent('Não lida: Seu pedido de “Cachecol” foi confirmado');
        expect(screen.getByText('Agora é só combinar a entrega.')).toBeInTheDocument();
        expect(screen.getByText('Alguém pediu “Casaco”')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Ver detalhes' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Ver doação' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Hoje' })).toBeInTheDocument();
    });

    it('aviso antigo sem título mostra a mensagem como título', async () => {
        servico.listarNotificacoes.mockResolvedValue([notificacao({ titulo: null, mensagem: 'Seu pedido foi confirmado!' })]);
        abrir();

        expect(await screen.findByText(/Seu pedido foi confirmado!/)).toBeInTheDocument();
    });

    it('separa as notificações de hoje das da semana', async () => {
        const tresDiasAtras = new Date(Date.now() - 3 * 86_400_000).toISOString();
        servico.listarNotificacoes.mockResolvedValue([notificacao(), notificacao({ id: 'n2', dataHora: tresDiasAtras })]);
        abrir();

        expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Esta semana' })).toBeInTheDocument();
    });

    it('sugestão de doação tem ícone próprio e leva ao pedido', async () => {
        servico.listarNotificacoes.mockResolvedValue([notificacao({
            tipo: 'COMBINACAO',
            titulo: 'Uma doação combina com seu pedido',
            mensagem: '“Cachecol” combina com “Roupas de frio”.',
            link: '/pedidos/s1',
        })]);
        servico.marcarComoLida.mockResolvedValue(notificacao({ lida: true }));
        abrir();

        const cartao = (await screen.findByText(/Uma doação combina/)).closest('li')!;
        expect(cartao.querySelector('.lucide-sparkles')).not.toBeNull();
        await userEvent.click(screen.getByRole('button', { name: 'Ver sugestão' }));

        expect(await screen.findByText('Sugestões do pedido')).toBeInTheDocument();
    });

    it('a ação marca a notificação como lida e leva ao item', async () => {
        servico.listarNotificacoes.mockResolvedValue([notificacao()]);
        servico.marcarComoLida.mockResolvedValue(notificacao({ lida: true }));
        const router = abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Ver detalhes' }));

        expect(servico.marcarComoLida).toHaveBeenCalledWith('n1');
        expect(await screen.findByText('Tela do pedido')).toBeInTheDocument();
        expect(router.state.location.pathname).toBe('/reservas/r1');
    });

    it('marca tudo como lido', async () => {
        servico.listarNotificacoes.mockResolvedValue([notificacao(), notificacao({ id: 'n2' })]);
        servico.marcarTodasComoLidas.mockResolvedValue(undefined);
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Marcar tudo como lido' }));

        expect(servico.marcarTodasComoLidas).toHaveBeenCalledOnce();
        expect(screen.queryByText(/Não lida:/)).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Marcar tudo como lido' })).not.toBeInTheDocument();
    });

    it('sem notificações mostra uma mensagem', async () => {
        servico.listarNotificacoes.mockResolvedValue([]);
        abrir();

        expect(await screen.findByText('Você ainda não tem notificações.')).toBeInTheDocument();
    });
});
