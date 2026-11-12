import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as servicoDoacoes from '@/services/doacoes';
import * as servicoSolicitacoes from '@/services/solicitacoes';
import type { Doacao } from '@/types/doacao';
import type { Solicitacao } from '@/types/solicitacao';

import Busca from './Busca';

vi.mock('@/services/doacoes');
vi.mock('@/services/solicitacoes');

const doacoes = vi.mocked(servicoDoacoes);
const solicitacoes = vi.mocked(servicoSolicitacoes);

function doacao(id: string, titulo: string): Doacao {
    return {
        id, titulo, descricao: null, fotos: [], categoria: null, tags: [], condicao: null,
        formasEntrega: [], validade: null, naoPerecivel: null, localizacao: null, situacao: 'DISPONIVEL',
        dataCadastro: '2026-10-01T00:00:00Z', atualizadaEm: '2026-10-01T00:00:00Z', publicadaEm: null,
        expiraEm: null, reservadaEm: null, entregueEm: null, souDoador: false, minhaReserva: null, totalPedidos: null,
    };
}

function solicitacao(id: string, titulo: string): Solicitacao {
    return {
        id, titulo, descricao: null, categoria: null, urgencia: 'ALTA', localizacao: null, fotos: [],
        situacao: 'ABERTA', dataCadastro: '2026-10-01T00:00:00Z', atualizadaEm: '2026-10-01T00:00:00Z', souDono: false,
    };
}

function abrir(url: string) {
    const router = createMemoryRouter([{ path: '/buscar', element: <Busca /> }], { initialEntries: [url] });
    render(<RouterProvider router={router} />);
}

describe('Busca', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('sem termo, não busca e mostra a dica', () => {
        abrir('/buscar');

        expect(screen.getByRole('heading', { name: 'Pesquisar' })).toBeInTheDocument();
        expect(doacoes.buscarDoacoes).not.toHaveBeenCalled();
        expect(solicitacoes.buscarSolicitacoes).not.toHaveBeenCalled();
    });

    it('busca o termo em doações e pedidos e mostra os resultados', async () => {
        doacoes.buscarDoacoes.mockResolvedValue([doacao('d1', 'Cadeira de escritório')]);
        solicitacoes.buscarSolicitacoes.mockResolvedValue([solicitacao('s1', 'Preciso de uma cadeira')]);

        abrir('/buscar?q=cadeira');

        expect(await screen.findByText('Cadeira de escritório')).toBeInTheDocument();
        expect(screen.getByText('Preciso de uma cadeira')).toBeInTheDocument();
        expect(doacoes.buscarDoacoes).toHaveBeenCalledWith({ q: 'cadeira' });
        expect(solicitacoes.buscarSolicitacoes).toHaveBeenCalledWith({ q: 'cadeira' });
    });

    it('sem resultados, mostra a mensagem de vazio', async () => {
        doacoes.buscarDoacoes.mockResolvedValue([]);
        solicitacoes.buscarSolicitacoes.mockResolvedValue([]);

        abrir('/buscar?q=xyz');

        expect(await screen.findByText(/Nada encontrado para/)).toBeInTheDocument();
    });
});
