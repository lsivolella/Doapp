import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ALIMENTOS, doacao, foto, ROUPAS } from '@/features/cadastro-doacao/testes/dados';
import * as doacoes from '@/services/doacoes';

import CadastrarItem from './CadastrarItem';

vi.mock('@/services/doacoes');
vi.mock('@/hooks/useCategorias', () => ({
    useCategorias: () => ({ categorias: [ROUPAS, ALIMENTOS], carregando: false, erro: null }),
}));

const servico = vi.mocked(doacoes);

function abrir(caminho: string) {
    const router = createMemoryRouter(
        [
            { path: '/adicionar/item/:id?', element: <CadastrarItem /> },
            { path: '/adicionar', element: <p>Tela Adicionar</p> },
            { path: '/doacoes/:id', element: <p>Página da doação</p> },
        ],
        { initialEntries: [caminho] },
    );
    render(<RouterProvider router={router} />);
    return router;
}

describe('CadastrarItem', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servico.descartarRascunho.mockResolvedValue(undefined);
    });

    it('sem rascunho, começa na etapa 1 e sai sem perguntar', async () => {
        servico.buscarRascunho.mockResolvedValue(undefined);
        const router = abrir('/adicionar/item');

        expect(await screen.findByRole('heading', { level: 1, name: 'Mostre o item com boas fotos' })).toBeInTheDocument();
        expect(screen.getByText('Rascunho ainda não salvo')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('link', { name: 'Voltar' }));

        expect(await screen.findByText('Tela Adicionar')).toBeInTheDocument();
        expect(router.state.location.pathname).toBe('/adicionar');
    });

    it('oferece continuar o rascunho existente e leva a URL até ele', async () => {
        servico.buscarRascunho.mockResolvedValue(doacao({ titulo: 'Cachecol vermelho' }));
        const router = abrir('/adicionar/item');

        expect(await screen.findByText('Cachecol vermelho')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Continuar rascunho' }));

        expect(await screen.findByRole('heading', { level: 1, name: 'Mostre o item com boas fotos' })).toBeInTheDocument();
        await waitFor(() => expect(router.state.location.pathname).toBe('/adicionar/item/d1'));
        expect(router.state.location.search).toBe('?etapa=1');
        expect(screen.getByRole('heading', { level: 1, name: 'Mostre o item com boas fotos' })).toBeInTheDocument();
        expect(screen.queryByText('Você tem um rascunho em andamento')).not.toBeInTheDocument();
        expect(servico.buscarRascunho).toHaveBeenCalledOnce();
    });

    it('começar de novo descarta o rascunho existente', async () => {
        servico.buscarRascunho.mockResolvedValue(doacao());
        abrir('/adicionar/item');

        await userEvent.click(await screen.findByRole('button', { name: 'Começar de novo' }));

        expect(servico.descartarRascunho).toHaveBeenCalledWith('d1');
        expect(await screen.findByRole('heading', { level: 1, name: 'Mostre o item com boas fotos' })).toBeInTheDocument();
    });

    it('retoma na primeira etapa pendente, com o nome do item no título e a hora do rascunho', async () => {
        servico.buscarDoacao.mockResolvedValue(doacao({
            titulo: 'Cachecol vermelho',
            fotos: [foto('f1')],
            atualizadaEm: new Date().toISOString(),
        }));
        abrir('/adicionar/item/d1');

        expect(await screen.findByRole('heading', { level: 1, name: 'Conte sobre Cachecol vermelho' })).toBeInTheDocument();
        expect(screen.getByText('Doar um item')).toBeInTheDocument();
        expect(screen.getByText('Rascunho salvo agora')).toBeInTheDocument();
        expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Detalhes');
    });

    it('doação já publicada vai para a página dela', async () => {
        servico.buscarDoacao.mockResolvedValue(doacao({ situacao: 'DISPONIVEL' }));
        abrir('/adicionar/item/d1');

        expect(await screen.findByText('Página da doação')).toBeInTheDocument();
    });

    describe('ao sair com um rascunho', () => {
        beforeEach(() => {
            servico.buscarDoacao.mockResolvedValue(doacao());
        });

        async function tentarSair() {
            abrir('/adicionar/item/d1');
            const cancelar = await screen.findByRole('link', { name: 'Voltar' });
            await act(async () => {});
            await userEvent.click(cancelar);
            return screen.findByRole('dialog', { name: 'Deseja descartar o rascunho?' });
        }

        it('Cancelar continua no cadastro', async () => {
            const dialogo = await tentarSair();

            await userEvent.click(screen.getAllByRole('button', { name: 'Cancelar' }).at(-1)!);

            await waitFor(() => expect(dialogo).not.toHaveAttribute('open'));
            expect(screen.getByRole('heading', { level: 1, name: 'Mostre o item com boas fotos' })).toBeInTheDocument();
            expect(servico.descartarRascunho).not.toHaveBeenCalled();
        });

        it('Sim descarta e sai', async () => {
            await tentarSair();

            await userEvent.click(screen.getByRole('button', { name: 'Sim, descartar' }));

            expect(await screen.findByText('Tela Adicionar')).toBeInTheDocument();
            expect(servico.descartarRascunho).toHaveBeenCalledWith('d1');
        });

        it('Não mantém o rascunho e sai', async () => {
            await tentarSair();

            await userEvent.click(screen.getByRole('button', { name: 'Não, manter rascunho' }));

            expect(await screen.findByText('Tela Adicionar')).toBeInTheDocument();
            expect(servico.descartarRascunho).not.toHaveBeenCalled();
        });

        it('se descartar falhar, avisa e continua no diálogo', async () => {
            servico.descartarRascunho.mockRejectedValue(new Error('fora do ar'));
            await tentarSair();

            await userEvent.click(screen.getByRole('button', { name: 'Sim, descartar' }));

            expect(await screen.findByText('Não conseguimos descartar o rascunho. Tente de novo.')).toBeInTheDocument();
            expect(screen.queryByText('Tela Adicionar')).not.toBeInTheDocument();
        });
    });
});
