import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import StepCard from './StepCard';

function montar(pendentes?: string[]) {
    render(
        <StepCard
            etapa={3}
            total={4}
            titulo='Localização e entrega'
            descricao='Conte onde o item está.'
            rotuloAvancar='Continuar'
            onAvancar={vi.fn()}
            onSalvarRascunho={vi.fn()}
            ocupado={false}
            pendentes={pendentes}
        />,
    );
}

describe('StepCard', () => {
    it('lista os campos pendentes antes dos botões de envio', () => {
        montar(['Bairro', 'Tipo de entrega']);

        const lista = screen.getByRole('alert');
        expect(lista).toHaveTextContent('Falta pouco');
        expect(within(lista).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Bairro', 'Tipo de entrega']);
        const botao = screen.getByRole('button', { name: 'Continuar' });
        expect(lista.compareDocumentPosition(botao) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('sem pendências, não mostra a lista', () => {
        montar([]);

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
