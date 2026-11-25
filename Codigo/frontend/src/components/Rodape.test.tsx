import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import Rodape from './Rodape';

function linksDe(logado: boolean) {
    render(<MemoryRouter><Rodape logado={logado} /></MemoryRouter>);
    return within(screen.getByRole('navigation', { name: 'Para você' })).getAllByRole('link').map((link) => link.textContent);
}

describe('Rodape', () => {
    it('para visitante, oferece criar conta e entrar', () => {
        expect(linksDe(false)).toEqual(['Criar conta', 'Entrar', 'Dicas de segurança']);
    });

    it('para quem já entrou, troca criar conta e entrar pelos atalhos da conta', () => {
        expect(linksDe(true)).toEqual(['Minhas doações', 'Dados da conta', 'Dicas de segurança']);
    });
});
