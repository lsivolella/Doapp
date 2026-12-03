import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { doacao } from '@/features/cadastro-doacao/testes/dados';
import { solicitacao } from '@/features/solicitacao/testes/dados';
import { ApiError } from '@/services/api';
import * as doacoes from '@/services/doacoes';
import * as solicitacoes from '@/services/solicitacoes';

import ItensExcluidos from './ItensExcluidos';

vi.mock('@/services/doacoes');
vi.mock('@/services/solicitacoes');
vi.mock('@/features/autenticacao/useAutenticacao', () => ({
    useAutenticacao: () => ({ situacao: 'autenticado', usuario: { nome: 'Maria' } }),
}));

const servicoDoacoes = vi.mocked(doacoes);
const servicoSolicitacoes = vi.mocked(solicitacoes);

const BERCO = doacao({ id: 'd1', titulo: 'Berço de madeira', deletadoEm: '2026-12-02T12:00:00Z' });
const CASACO = solicitacao({ id: 's1', titulo: 'Casaco infantil', deletadoEm: '2026-12-01T12:00:00Z' });

function abrir() {
    render(<MemoryRouter><ItensExcluidos /></MemoryRouter>);
}

describe('ItensExcluidos', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('lista doações e pedidos excluídos, do mais recente para o mais antigo', async () => {
        servicoDoacoes.listarDoacoesExcluidas.mockResolvedValue([BERCO]);
        servicoSolicitacoes.listarSolicitacoesExcluidas.mockResolvedValue([CASACO]);
        abrir();

        const titulos = (await screen.findAllByRole('heading', { level: 2 })).map((titulo) => titulo.textContent);
        expect(titulos).toEqual(['Berço de madeira', 'Casaco infantil']);
        expect(screen.getByText(/Doação · excluído em/)).toBeInTheDocument();
        expect(screen.getByText(/Pedido · excluído em/)).toBeInTheDocument();
    });

    it('mostra o estado vazio quando não há nada excluído', async () => {
        servicoDoacoes.listarDoacoesExcluidas.mockResolvedValue([]);
        servicoSolicitacoes.listarSolicitacoesExcluidas.mockResolvedValue([]);
        abrir();

        expect(await screen.findByRole('heading', { name: 'Nada por aqui' })).toBeInTheDocument();
    });

    it('reativa uma doação e recarrega a lista', async () => {
        servicoDoacoes.listarDoacoesExcluidas.mockResolvedValueOnce([BERCO]).mockResolvedValue([]);
        servicoSolicitacoes.listarSolicitacoesExcluidas.mockResolvedValue([]);
        servicoDoacoes.reativarDoacao.mockResolvedValue({ ...BERCO, deletadoEm: null });
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Reativar Berço de madeira' }));

        expect(servicoDoacoes.reativarDoacao).toHaveBeenCalledWith('d1');
        expect(await screen.findByRole('status')).toHaveTextContent('“Berço de madeira” foi reativado.');
        await waitFor(() => expect(screen.getByRole('heading', { name: 'Nada por aqui' })).toBeInTheDocument());
    });

    it('reativa um pedido pelo serviço de pedidos', async () => {
        servicoDoacoes.listarDoacoesExcluidas.mockResolvedValue([]);
        servicoSolicitacoes.listarSolicitacoesExcluidas.mockResolvedValue([CASACO]);
        servicoSolicitacoes.reativarSolicitacao.mockResolvedValue({ ...CASACO, deletadoEm: null });
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Reativar Casaco infantil' }));

        expect(servicoSolicitacoes.reativarSolicitacao).toHaveBeenCalledWith('s1');
    });

    it('mostra o erro da API ao reativar', async () => {
        servicoDoacoes.listarDoacoesExcluidas.mockResolvedValue([BERCO]);
        servicoSolicitacoes.listarSolicitacoesExcluidas.mockResolvedValue([]);
        servicoDoacoes.reativarDoacao.mockRejectedValue(new ApiError(404, 'Doação não encontrada.'));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Reativar Berço de madeira' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Doação não encontrada.');
    });
});
