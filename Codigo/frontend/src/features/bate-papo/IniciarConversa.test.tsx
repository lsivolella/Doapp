import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import IniciarConversa from './IniciarConversa';

const autenticacao = vi.hoisted(() => ({ situacao: 'visitante' }));
vi.mock('@/features/autenticacao/useAutenticacao', () => ({ useAutenticacao: () => autenticacao }));
vi.mock('@/services/conversas');

describe('IniciarConversa', () => {
    it('quem não entrou na conta vai para o login e volta para a página do item', () => {
        const router = createMemoryRouter([
            { path: '/doacoes/:id', element: <IniciarConversa inicio={{ doacaoId: 'd1' }} rotulo='Tirar dúvidas com o doador' /> },
        ], { initialEntries: ['/doacoes/d1'] });
        render(<RouterProvider router={router} />);

        const link = screen.getByRole('link', { name: 'Entre para conversar' });
        expect(link).toHaveAttribute('href', '/entrar');
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
