import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { doacao, foto, ROUPAS } from '@/features/cadastro-doacao/testes/dados';
import { ApiError } from '@/services/api';
import * as doacoes from '@/services/doacoes';

import ItemPublicado from './ItemPublicado';

vi.mock('@/services/doacoes');

const servico = vi.mocked(doacoes);

function abrir() {
    const router = createMemoryRouter(
        [
            { path: '/adicionar/item/:id/publicado', element: <ItemPublicado /> },
            { path: '/adicionar/item/:id', element: <p>Cadastro</p> },
        ],
        { initialEntries: ['/adicionar/item/d1/publicado'] },
    );
    render(<RouterProvider router={router} />);
    return router;
}

describe('ItemPublicado', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('confirma a publicação com o prazo, a prévia e os próximos passos', async () => {
        servico.buscarDoacao.mockResolvedValue(doacao({
            situacao: 'DISPONIVEL', titulo: 'Cachecol', descricao: 'De lã', fotos: [foto('f1')], categoria: ROUPAS,
            condicao: 'USADO_EXCELENTE', formasEntrega: ['A_COMBINAR'], localizacao: { bairro: 'Savassi', cidade: 'Belo Horizonte' },
            expiraEm: '2026-11-26T15:00:00Z',
        }));
        abrir();

        expect(await screen.findByRole('heading', { level: 1, name: 'Cachecol já está no ar!' })).toBeInTheDocument();
        expect(screen.getByText('Doação publicada')).toBeInTheDocument();
        expect(screen.getByText(/Ela já aparece para pessoas próximas/)).toHaveTextContent('até 26/11/2026');
        expect(screen.getByRole('link', { name: 'Ver minha doação' })).toHaveAttribute('href', '/doacoes/d1');
        expect(screen.getByText('Savassi')).toBeInTheDocument();
        expect(screen.getByText('Usado - Excelente')).toBeInTheDocument();

        const proximos = screen.getByRole('region', { name: 'E agora?' });
        expect(within(proximos).getAllByRole('listitem')).toHaveLength(3);
        expect(within(proximos).getByRole('button', { name: 'Compartilhar' })).toBeInTheDocument();
    });

    it('compartilha o link da página da doação', async () => {
        const share = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'share', { value: share, configurable: true });
        servico.buscarDoacao.mockResolvedValue(doacao({ situacao: 'DISPONIVEL', titulo: 'Cachecol' }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Compartilhar' }));

        expect(share).toHaveBeenCalledWith(expect.objectContaining({
            title: 'Cachecol', url: `${window.location.origin}/api/compartilhar/doacoes/d1`,
        }));
        Reflect.deleteProperty(navigator, 'share');
    });

    it('sem compartilhamento nativo, oferece WhatsApp e copia o link', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        servico.buscarDoacao.mockResolvedValue(doacao({ situacao: 'DISPONIVEL', titulo: 'Cachecol' }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Compartilhar' }));
        expect(screen.getByRole('link', { name: 'Enviar no WhatsApp' })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Copiar link' }));

        expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/api/compartilhar/doacoes/d1`);
        expect(await screen.findByText('Link copiado')).toBeInTheDocument();
    });

    it('rascunho ainda não publicado volta para o cadastro', async () => {
        servico.buscarDoacao.mockResolvedValue(doacao());
        const router = abrir();

        expect(await screen.findByText('Cadastro')).toBeInTheDocument();
        expect(router.state.location.pathname).toBe('/adicionar/item/d1');
    });

    it('mostra o erro se a doação não existir', async () => {
        servico.buscarDoacao.mockRejectedValue(new ApiError(404, 'Doação não encontrada.'));
        abrir();

        expect(await screen.findByRole('alert')).toHaveTextContent('Doação não encontrada.');
    });
});
