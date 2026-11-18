import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import BotaoCompartilhar from './BotaoCompartilhar';

const item = { tipo: 'doacao' as const, id: 'd1', titulo: 'Berço', localizacao: { bairro: 'Ipiranga', cidade: 'Belo Horizonte' } };

describe('BotaoCompartilhar', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('no celular usa o compartilhamento nativo com texto e link', async () => {
        const share = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { share }));
        render(<BotaoCompartilhar item={item} />);

        await userEvent.click(screen.getByRole('button', { name: 'Compartilhar' }));

        expect(share).toHaveBeenCalledWith({
            title: 'Berço',
            text: 'Olha essa doação no Doapp: Berço, em Ipiranga, Belo Horizonte. É de graça!',
            url: `${window.location.origin}/api/compartilhar/doacoes/d1`,
        });
        expect(screen.queryByRole('link', { name: 'Enviar no WhatsApp' })).not.toBeInTheDocument();
    });

    it('no computador abre as opções de WhatsApp e copiar link', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { share: undefined, clipboard: { writeText } }));
        render(<BotaoCompartilhar item={item} />);

        await userEvent.click(screen.getByRole('button', { name: 'Compartilhar' }));

        const whatsapp = screen.getByRole('link', { name: 'Enviar no WhatsApp' });
        expect(whatsapp).toHaveAttribute('target', '_blank');
        expect(whatsapp.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\?text=Olha%20essa%20doa/);

        await userEvent.click(screen.getByRole('button', { name: 'Copiar link' }));

        expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/api/compartilhar/doacoes/d1`);
        expect(await screen.findByText('Link copiado')).toBeInTheDocument();
    });

    it('Esc fecha as opções', async () => {
        vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { share: undefined }));
        render(<BotaoCompartilhar item={item} />);

        await userEvent.click(screen.getByRole('button', { name: 'Compartilhar' }));
        await userEvent.keyboard('{Escape}');

        expect(screen.queryByRole('link', { name: 'Enviar no WhatsApp' })).not.toBeInTheDocument();
    });
});
