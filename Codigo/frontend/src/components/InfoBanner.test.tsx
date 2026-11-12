import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import InfoBanner from './InfoBanner';

describe('InfoBanner', () => {
    it('mostra os itens sem marcador por padrão', () => {
        render(<InfoBanner title='Dicas' items={['Use boa luz.', 'Mostre os defeitos.']} />);

        expect(screen.getByText('Dicas')).toBeInTheDocument();
        const itens = screen.getAllByRole('listitem');
        expect(itens.map((item) => item.textContent)).toEqual(['Use boa luz.', 'Mostre os defeitos.']);
        itens.forEach((item) => expect(item.className).not.toContain('before:'));
    });

    it('com bullets, mostra o marcador em cada item, mesmo sendo um só', () => {
        render(<InfoBanner title='Dicas' items={['Use boa luz.']} bullets />);

        expect(screen.getByRole('listitem').className).toContain('before:');
    });

    it('aceita texto livre como children', () => {
        render(<InfoBanner title='Privacidade'>Só o bairro aparece.</InfoBanner>);

        expect(screen.getByText('Só o bairro aparece.')).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
});
