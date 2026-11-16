import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import CardDoador from './CardDoador';

describe('CardDoador', () => {
    it('instituição verificada mostra o selo e o que ele significa', () => {
        render(<CardDoador nome='Bazar São José' verificado />);

        expect(screen.getByText('Instituição verificada')).toBeInTheDocument();
        expect(screen.getByText(/CNPJ desta instituição na Receita Federal/)).toBeInTheDocument();
    });

    it('sem verificação não mostra selo', () => {
        render(<CardDoador nome='Maria' />);

        expect(screen.queryByText('Instituição verificada')).not.toBeInTheDocument();
    });
});
