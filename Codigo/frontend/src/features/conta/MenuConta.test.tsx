import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MenuConta from './MenuConta';

const sair = vi.fn();

vi.mock('@/features/autenticacao/useAutenticacao', () => ({
    useAutenticacao: () => ({ situacao: 'logado', usuario: { nome: 'Maria Souza' }, sair }),
}));
vi.mock('@/features/notificacoes/useNaoLidas', () => ({
    useNaoLidas: () => ({ naoLidas: 3, recarregar: () => {} }),
}));

function abrir(caminho: string) {
    const router = createMemoryRouter(
        [
            { path: '*', element: <MenuConta /> },
        ],
        { initialEntries: [caminho] },
    );
    render(<RouterProvider router={router} />);
    return router;
}

describe('MenuConta', () => {
    beforeEach(() => {
        sair.mockReset().mockResolvedValue(undefined);
    });

    it('mostra o nome, os itens e o total de notificações não lidas', () => {
        abrir('/notificacoes');

        expect(screen.getByText('Maria Souza')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Notificações/ })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('link', { name: /Notificações/ })).toHaveTextContent('3');
        expect(screen.getByRole('link', { name: 'Minhas doações' })).toHaveAttribute('href', '/minhas-doacoes');
        expect(screen.queryByText('Favoritos')).not.toBeInTheDocument();
    });

    it('marca a aba certa da página Você', () => {
        abrir('/voce?aba=pedindo');

        expect(screen.getByRole('link', { name: 'Pedidos e interesses' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('link', { name: 'Meu perfil' })).not.toHaveAttribute('aria-current');
    });

    it('sair encerra a sessão e volta ao início', async () => {
        const router = abrir('/notificacoes');

        await userEvent.click(screen.getByRole('button', { name: 'Sair' }));

        expect(sair).toHaveBeenCalledOnce();
        expect(router.state.location.pathname).toBe('/');
    });
});
