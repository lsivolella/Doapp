import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import { NaoLidasContext } from '@/features/bate-papo/contextoNaoLidas';

import NavegacaoInferior from './NavegacaoInferior';

function abrir(total: number) {
    const router = createMemoryRouter([{
        path: '/',
        element: (
            <NaoLidasContext.Provider value={{ total, atualizar: () => {} }}>
                <NavegacaoInferior />
            </NaoLidasContext.Provider>
        ),
    }]);
    render(<RouterProvider router={router} />);
}

describe('NavegacaoInferior', () => {
    it('a aba Bate-papo avisa quantas mensagens não foram lidas', () => {
        abrir(3);

        expect(screen.getByRole('link', { name: /^Bate-papo\s*\(3 mensagens não lidas\)$/ })).toHaveAttribute('href', '/bate-papo');
        expect(screen.getByRole('link', { name: 'Início' })).toBeInTheDocument();
    });

    it('sem mensagens novas, não mostra aviso', () => {
        abrir(0);

        expect(screen.getByRole('link', { name: 'Bate-papo' })).toBeInTheDocument();
    });
});
