import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as conversas from '@/services/conversas';
import type { Conversa } from '@/types/conversa';

import Conversas from './Conversas';

vi.mock('@/services/conversas');

const servico = vi.mocked(conversas);

function conversa(campos: Partial<Conversa> = {}): Conversa {
    return {
        id: 'c1',
        item: { tipo: 'DOACAO', id: 'd1', titulo: 'Berço de madeira', fotoUrl: null, situacao: 'DISPONIVEL' },
        outraPessoa: 'Gabriela',
        souAutor: false,
        ultimaMensagem: { conteudo: 'Pode ser sábado de manhã?', enviadaEm: new Date().toISOString(), minha: false },
        naoLidas: 2,
        reserva: null,
        dataInicio: '2026-11-09T12:00:00Z',
        atualizadaEm: '2026-11-09T12:00:00Z',
        ...campos,
    };
}

function abrir() {
    const router = createMemoryRouter([{ path: '/bate-papo', element: <Conversas /> }], { initialEntries: ['/bate-papo'] });
    render(<RouterProvider router={router} />);
}

describe('Conversas', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('mostra a última mensagem, o item e as não lidas de cada conversa', async () => {
        servico.listarConversas.mockResolvedValue([
            conversa(),
            conversa({
                id: 'c2',
                outraPessoa: 'Bazar da Paróquia',
                item: { tipo: 'SOLICITACAO', id: 's1', titulo: 'Roupas de frio', fotoUrl: null, situacao: 'ABERTA' },
                ultimaMensagem: { conteudo: 'Obrigada!', enviadaEm: '2026-11-01T12:00:00Z', minha: true },
                naoLidas: 0,
            }),
        ]);
        abrir();

        const gabriela = await screen.findByRole('link', { name: /Gabriela/ });
        expect(gabriela).toHaveAttribute('href', '/bate-papo/c1');
        expect(within(gabriela).getByText('Doação: Berço de madeira')).toBeInTheDocument();
        expect(within(gabriela).getByText('Pode ser sábado de manhã?')).toBeInTheDocument();
        expect(within(gabriela).getByText(/mensagens não lidas/)).toBeInTheDocument();

        const bazar = screen.getByRole('link', { name: /Bazar da Paróquia/ });
        expect(within(bazar).getByText('Pedido: Roupas de frio')).toBeInTheDocument();
        expect(bazar).toHaveTextContent('Você: Obrigada!');
        expect(within(bazar).queryByText(/não lida/)).not.toBeInTheDocument();
    });

    it('sem conversas, explica como começar uma', async () => {
        servico.listarConversas.mockResolvedValue([]);
        abrir();

        expect(await screen.findByRole('heading', { name: 'Nenhuma conversa ainda' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver doações e pedidos' })).toHaveAttribute('href', '/');
    });
});
