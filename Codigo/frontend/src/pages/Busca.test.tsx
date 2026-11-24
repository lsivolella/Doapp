import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as servicoDoacoes from '@/services/doacoes';
import * as servicoSolicitacoes from '@/services/solicitacoes';
import type { Doacao } from '@/types/doacao';
import type { Solicitacao } from '@/types/solicitacao';

import Busca from './Busca';

vi.mock('@/services/doacoes');
vi.mock('@/services/solicitacoes');
vi.mock('@/hooks/useCategorias', () => ({
    useCategorias: () => ({
        categorias: [{ id: 'cat-moveis', nome: 'Móveis' }],
        carregando: false,
        erro: null,
    }),
}));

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

    it('sem filtros, não busca e mostra a dica', () => {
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
        expect(doacoes.buscarDoacoes).toHaveBeenCalledWith({ q: 'cadeira', categoriaId: '', cidade: '' });
        expect(solicitacoes.buscarSolicitacoes).toHaveBeenCalledWith({
            q: 'cadeira', categoriaId: '', cidade: '', urgencia: undefined,
        });
    });

    it('combina texto, categoria, cidade e urgência nos filtros', async () => {
        doacoes.buscarDoacoes.mockResolvedValue([]);
        solicitacoes.buscarSolicitacoes.mockResolvedValue([solicitacao('s1', 'Fraldas P')]);

        abrir('/buscar?q=fralda&categoria=cat-moveis&cidade=Belo%20Horizonte&urgencia=ALTA');

        expect(await screen.findByText('Fraldas P')).toBeInTheDocument();
        expect(doacoes.buscarDoacoes).toHaveBeenCalledWith({
            q: 'fralda', categoriaId: 'cat-moveis', cidade: 'Belo Horizonte',
        });
        expect(solicitacoes.buscarSolicitacoes).toHaveBeenCalledWith({
            q: 'fralda', categoriaId: 'cat-moveis', cidade: 'Belo Horizonte', urgencia: 'ALTA',
        });
    });

    it('urgência inválida na URL é ignorada', async () => {
        doacoes.buscarDoacoes.mockResolvedValue([]);
        solicitacoes.buscarSolicitacoes.mockResolvedValue([]);

        abrir('/buscar?q=berco&urgencia=AGORA');

        await vi.waitFor(() => expect(solicitacoes.buscarSolicitacoes).toHaveBeenCalled());
        expect(solicitacoes.buscarSolicitacoes).toHaveBeenCalledWith({
            q: 'berco', categoriaId: '', cidade: '', urgencia: undefined,
        });
    });

    it('sem resultados, mostra a mensagem de vazio', async () => {
        doacoes.buscarDoacoes.mockResolvedValue([]);
        solicitacoes.buscarSolicitacoes.mockResolvedValue([]);

        abrir('/buscar?q=xyz');

        expect(await screen.findByText(/Nada encontrado/)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Ver tudo em/ })).not.toBeInTheDocument();
    });

    it('sem resultados para o termo, oferece a categoria provável', async () => {
        doacoes.buscarDoacoes.mockResolvedValue([]);
        solicitacoes.buscarSolicitacoes.mockResolvedValue([]);
        abrir('/buscar?q=estante de livros');

        await userEvent.click(await screen.findByRole('button', { name: 'Ver tudo em Móveis' }));

        await vi.waitFor(() => expect(doacoes.buscarDoacoes).toHaveBeenLastCalledWith({ q: '', categoriaId: 'cat-moveis', cidade: '' }));
    });
});
