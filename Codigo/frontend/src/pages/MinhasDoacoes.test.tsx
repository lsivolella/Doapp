import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { doacao, foto } from '@/features/cadastro-doacao/testes/dados';
import { ApiError } from '@/services/api';
import * as doacoes from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

import MinhasDoacoes from './MinhasDoacoes';

vi.mock('@/services/doacoes');
vi.mock('@/features/autenticacao/useAutenticacao', () => ({
    useAutenticacao: () => ({ situacao: 'visitante', usuario: null }),
}));

const servico = vi.mocked(doacoes);

const DISPONIVEL = doacao({ id: 'd1', titulo: 'Berço de madeira', situacao: 'DISPONIVEL', totalPedidos: 2, fotos: [foto('f1')], publicadaEm: new Date().toISOString() });
const SEM_PEDIDOS = doacao({ id: 'd2', titulo: 'Casacos infantis', situacao: 'DISPONIVEL', totalPedidos: 0 });
const RESERVADA = doacao({ id: 'd3', titulo: 'Livros escolares', situacao: 'RESERVADA', reservadaEm: new Date().toISOString() });
const ENTREGUE = doacao({ id: 'd4', titulo: 'Mesa', situacao: 'ENTREGUE', entregueEm: '2026-11-01T12:00:00Z' });
const CANCELADA = doacao({ id: 'd5', titulo: 'Sofá', situacao: 'CANCELADA' });
const RASCUNHO = doacao({ id: 'd6', titulo: 'Cadeira', situacao: 'RASCUNHO', atualizadaEm: new Date().toISOString() });

function abrir(caminho = '/minhas-doacoes', lista: Doacao[] = [DISPONIVEL, SEM_PEDIDOS, RESERVADA, ENTREGUE, CANCELADA, RASCUNHO]) {
    servico.listarMinhasDoacoes.mockResolvedValue(lista);
    const router = createMemoryRouter([{ path: '/minhas-doacoes', element: <MinhasDoacoes /> }], { initialEntries: [caminho] });
    render(<RouterProvider router={router} />);
    return router;
}

function linhaDe(titulo: string) {
    return screen.getByRole('heading', { name: titulo }).closest('article') as HTMLElement;
}

describe('MinhasDoacoes', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('separa as doações em abas com o total de cada uma', async () => {
        abrir();

        expect(await screen.findByRole('heading', { level: 1, name: 'Minhas doações' })).toBeInTheDocument();
        const abas = screen.getAllByRole('tab').map((aba) => aba.textContent);
        expect(abas).toEqual(['No ar (2)', 'Em andamento (1)', 'Concluídas (2)', 'Rascunhos (1)']);
        expect(screen.getByRole('tab', { name: 'No ar (2)' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('link', { name: 'Doar um item' })).toHaveAttribute('href', '/adicionar/item');
    });

    it('mostra a ação principal de cada situação', async () => {
        const router = abrir();

        await screen.findByRole('heading', { name: 'Berço de madeira' });
        expect(within(linhaDe('Berço de madeira')).getByRole('link', { name: 'Ver 2 interessados' })).toHaveAttribute('href', '/doacoes/d1#interessados');
        expect(within(linhaDe('Berço de madeira')).getByText(/2 interessados · publicada agora/)).toBeInTheDocument();
        expect(within(linhaDe('Casacos infantis')).getByRole('link', { name: 'Ver doação' })).toHaveAttribute('href', '/doacoes/d2');

        await userEvent.click(screen.getByRole('tab', { name: 'Em andamento (1)' }));
        expect(within(linhaDe('Livros escolares')).getByRole('link', { name: 'Ver reserva' })).toHaveAttribute('href', '/doacoes/d3');
        expect(router.state.location.search).toBe('?aba=andamento');

        await userEvent.click(screen.getByRole('tab', { name: 'Concluídas (2)' }));
        expect(within(linhaDe('Mesa')).getByText('Entregue em 01/11/2026')).toBeInTheDocument();
        expect(within(linhaDe('Sofá')).getByText('Cancelada')).toBeInTheDocument();

        await userEvent.click(screen.getByRole('tab', { name: 'Rascunhos (1)' }));
        expect(within(linhaDe('Cadeira')).getByRole('link', { name: 'Continuar' })).toHaveAttribute('href', '/adicionar/item/d6');
    });

    it('troca de aba com as setas do teclado', async () => {
        abrir();

        (await screen.findByRole('tab', { name: 'No ar (2)' })).focus();
        await userEvent.keyboard('{ArrowRight}');

        expect(screen.getByRole('tab', { name: 'Em andamento (1)' })).toHaveFocus();
        expect(screen.getByRole('tab', { name: 'Em andamento (1)' })).toHaveAttribute('aria-selected', 'true');
    });

    it('o menu da doação disponível oferece ver, editar e cancelar', async () => {
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Mais ações para Berço de madeira' }));

        const menu = screen.getByRole('menu', { name: 'Mais ações para Berço de madeira' });
        expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Ver doação', 'Editar', 'Cancelar doação', 'Excluir doação']);
        expect(within(menu).getByRole('menuitem', { name: 'Editar' })).toHaveAttribute('href', '/doacoes/d1/editar');

        await userEvent.keyboard('{Escape}');
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('cancela depois de confirmar e recarrega a lista', async () => {
        servico.cancelarDoacao.mockResolvedValue(doacao({ id: 'd1', situacao: 'CANCELADA' }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Mais ações para Berço de madeira' }));
        await userEvent.click(screen.getByRole('menuitem', { name: 'Cancelar doação' }));
        const dialogo = screen.getByRole('dialog', { name: 'Cancelar esta doação?' });
        servico.listarMinhasDoacoes.mockResolvedValue([doacao({ id: 'd1', titulo: 'Berço de madeira', situacao: 'CANCELADA' })]);
        await userEvent.click(within(dialogo).getByRole('button', { name: 'Sim, cancelar' }));

        expect(servico.cancelarDoacao).toHaveBeenCalledWith('d1');
        await waitFor(() => expect(screen.getByRole('tab', { name: 'Concluídas (1)' })).toBeInTheDocument());
        expect(servico.listarMinhasDoacoes).toHaveBeenCalledTimes(2);
    });

    it('exclui sem apagar depois de confirmar e recarrega a lista', async () => {
        servico.excluirDoacao.mockResolvedValue(doacao({ id: 'd1', situacao: 'DISPONIVEL', deletadoEm: '2026-12-03T12:00:00Z' }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Mais ações para Berço de madeira' }));
        await userEvent.click(screen.getByRole('menuitem', { name: 'Excluir doação' }));
        const dialogo = screen.getByRole('dialog', { name: 'Excluir esta doação?' });
        expect(dialogo).toHaveTextContent('Itens excluídos');
        await userEvent.click(within(dialogo).getByRole('button', { name: 'Sim, excluir' }));

        expect(servico.excluirDoacao).toHaveBeenCalledWith('d1');
        await waitFor(() => expect(servico.listarMinhasDoacoes).toHaveBeenCalledTimes(2));
    });

    it('mostra o erro da API no diálogo e não fecha', async () => {
        servico.cancelarDoacao.mockRejectedValue(new ApiError(409, 'Só dá para cancelar uma doação disponível.'));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Mais ações para Berço de madeira' }));
        await userEvent.click(screen.getByRole('menuitem', { name: 'Cancelar doação' }));
        await userEvent.click(screen.getByRole('button', { name: 'Sim, cancelar' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Só dá para cancelar uma doação disponível.');
    });

    it('descarta um rascunho pelo menu', async () => {
        servico.descartarRascunho.mockResolvedValue(undefined);
        abrir('/minhas-doacoes?aba=rascunhos');

        await userEvent.click(await screen.findByRole('button', { name: 'Mais ações para Cadeira' }));
        await userEvent.click(screen.getByRole('menuitem', { name: 'Descartar rascunho' }));
        await userEvent.click(screen.getByRole('button', { name: 'Sim, descartar' }));

        expect(servico.descartarRascunho).toHaveBeenCalledWith('d6');
    });

    it('sem nenhuma doação, convida a doar', async () => {
        abrir('/minhas-doacoes', []);

        expect(await screen.findByRole('heading', { name: 'Você ainda não doou nada' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Doar meu primeiro item' })).toHaveAttribute('href', '/adicionar/item');
        expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    });

    it('aba vazia explica o que aparece nela', async () => {
        abrir('/minhas-doacoes?aba=andamento', [DISPONIVEL]);

        expect(await screen.findByText('Quando você escolher quem recebe, a doação aparece aqui.')).toBeInTheDocument();
    });
});
