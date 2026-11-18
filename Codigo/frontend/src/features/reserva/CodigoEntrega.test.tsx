import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { linkEntrega } from '@/types/reserva';

import CodigoEntrega from './CodigoEntrega';

describe('CodigoEntrega', () => {
    it('o QR leva para a tela de entrega do doador com o código', () => {
        expect(linkEntrega('r1', '482913', 'https://doapp.app')).toBe('https://doapp.app/reservas/r1/entregar?codigo=482913');
    });

    it('mostra o QR e os números separados para ditar', async () => {
        render(<CodigoEntrega reservaId='r1' codigo='482913' />);

        const qr = await screen.findByRole('img', { name: 'QR code de entrega' });
        expect(qr.querySelector('svg')).not.toBeNull();
        expect(screen.getByText('482 913')).toHaveAccessibleName('Código 4 8 2 9 1 3');
        expect(screen.getByText(/Não envie este código antes de receber o item/)).toBeInTheDocument();
    });
});
