import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ALIMENTOS, doacao, foto, ROUPAS } from '@/features/cadastro-doacao/testes/dados';
import * as doacoes from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

import EditarDoacao from './EditarDoacao';

vi.mock('@/services/doacoes');
vi.mock('@/services/localizacao');
vi.mock('@/features/cadastro-doacao/MapaAproximado', () => ({ default: () => null }));
vi.mock('@/features/autenticacao/useAutenticacao', () => ({
    useAutenticacao: () => ({ usuario: { localizacao: { bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG' } } }),
}));
vi.mock('@/hooks/useCategorias', () => ({
    useCategorias: () => ({ categorias: [ROUPAS, ALIMENTOS], carregando: false, erro: null }),
}));

const servico = vi.mocked(doacoes);

function publicada(campos: Partial<Doacao> = {}) {
    return doacao({
        situacao: 'DISPONIVEL',
        souDoador: true,
        titulo: 'Cachecol vermelho',
        descricao: 'De lã',
        fotos: [foto('a'), foto('b')],
        categoria: ROUPAS,
        condicao: 'USADO_BOM',
        formasEntrega: ['A_COMBINAR'],
        localizacao: { bairro: 'Savassi', cidade: 'Belo Horizonte' },
        ...campos,
    });
}

function abrir() {
    const router = createMemoryRouter(
        [
            { path: '/doacoes/:id/editar', element: <EditarDoacao /> },
            { path: '/doacoes/:id', element: <p>Página da doação</p> },
        ],
        { initialEntries: ['/doacoes/d1/editar'] },
    );
    render(<RouterProvider router={router} />);
    return router;
}

describe('EditarDoacao', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servico.removerFoto.mockResolvedValue(undefined);
    });

    it('abre na revisão, sem rascunho, com o botão de salvar alterações', async () => {
        servico.buscarDoacao.mockResolvedValue(publicada());
        const router = abrir();

        expect(await screen.findByRole('heading', { level: 1, name: 'Revise e salve Cachecol vermelho' })).toBeInTheDocument();
        expect(screen.getByText('Editar doação')).toBeInTheDocument();
        expect(screen.getByText('Sem alterações')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Salvar rascunho' })).not.toBeInTheDocument();
        expect(screen.queryByText('Disponibilidade')).not.toBeInTheDocument();
        await waitFor(() => expect(router.state.location.search).toBe('?etapa=4'));
    });

    it('só salva no fim e apaga as fotos removidas depois de salvar', async () => {
        servico.buscarDoacao.mockResolvedValue(publicada());
        servico.editarDoacao.mockImplementation(async (id, dados) => publicada({ id, titulo: dados.titulo }));
        const router = abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Editar fotos' }));
        await userEvent.click(screen.getByRole('button', { name: 'Remover a foto 2' }));
        expect(servico.removerFoto).not.toHaveBeenCalled();
        expect(screen.getByText('Alterações ainda não salvas')).toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
        const nome = await screen.findByLabelText('Nome do item');
        await userEvent.clear(nome);
        await userEvent.type(nome, 'Cachecol azul');
        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
        await userEvent.click(await screen.findByRole('button', { name: 'Continuar' }));
        expect(servico.editarDoacao).not.toHaveBeenCalled();
        expect(servico.atualizarRascunho).not.toHaveBeenCalled();

        await userEvent.click(await screen.findByRole('button', { name: 'Salvar alterações' }));

        expect(await screen.findByText('Página da doação')).toBeInTheDocument();
        expect(servico.editarDoacao).toHaveBeenCalledWith('d1', expect.objectContaining({ titulo: 'Cachecol azul', ordemFotos: ['a'] }));
        expect(servico.removerFoto).toHaveBeenCalledWith('d1', 'b');
        expect(router.state.location.pathname).toBe('/doacoes/d1');
    });

    it('ao sair com alterações, pergunta e não apaga nada', async () => {
        servico.buscarDoacao.mockResolvedValue(publicada());
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Editar fotos' }));
        await userEvent.click(screen.getByRole('button', { name: 'Remover a foto 2' }));
        await act(async () => {});
        await userEvent.click(screen.getByRole('link', { name: 'Voltar' }));
        await screen.findByRole('dialog', { name: 'Descartar as alterações?' });
        await userEvent.click(screen.getByRole('button', { name: 'Sim, descartar' }));

        expect(await screen.findByText('Página da doação')).toBeInTheDocument();
        expect(servico.removerFoto).not.toHaveBeenCalled();
        expect(servico.descartarRascunho).not.toHaveBeenCalled();
    });

    it('doação reservada não pode ser editada', async () => {
        servico.buscarDoacao.mockResolvedValue(publicada({ situacao: 'RESERVADA' }));
        abrir();

        expect(await screen.findByRole('heading', { name: 'Esta doação não pode ser editada' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver a doação' })).toHaveAttribute('href', '/doacoes/d1');
    });

    it('só quem doou edita', async () => {
        servico.buscarDoacao.mockResolvedValue(publicada({ souDoador: false }));
        abrir();

        expect(await screen.findByText('Só quem doou pode editar a doação.')).toBeInTheDocument();
    });
});
