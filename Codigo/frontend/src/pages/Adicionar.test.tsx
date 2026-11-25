import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { doacao } from '@/features/cadastro-doacao/testes/dados';
import * as doacoes from '@/services/doacoes';

import Adicionar from './Adicionar';

vi.mock('@/services/doacoes');

const servico = vi.mocked(doacoes);

function abrir() {
    render(<MemoryRouter><Adicionar /></MemoryRouter>);
}

describe('Adicionar', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('leva ao cadastro de item e ao de pedido', async () => {
        servico.buscarRascunho.mockResolvedValue(undefined);
        abrir();

        expect(screen.getByRole('heading', { level: 1, name: 'O que você quer fazer hoje?' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Cadastrar item' })).toHaveAttribute('href', '/adicionar/item');
        expect(screen.getByRole('link', { name: 'Cadastrar pedido de ajuda' })).toHaveAttribute('href', '/adicionar/pedido');
        expect(screen.getByRole('heading', { level: 2, name: 'Doar um item' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'Pedir ajuda' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver todas as dicas' })).toHaveAttribute('href', '/dicas-de-seguranca');
        await vi.waitFor(() => expect(servico.buscarRascunho).toHaveBeenCalled());
        expect(screen.queryByRole('region', { name: 'Rascunho em andamento' })).not.toBeInTheDocument();
    });

    it('com um rascunho, oferece continuar de onde parou', async () => {
        servico.buscarRascunho.mockResolvedValue(doacao({ id: 'd7', titulo: 'Mesa de jantar', atualizadaEm: new Date().toISOString() }));
        abrir();

        const faixa = await screen.findByRole('region', { name: 'Rascunho em andamento' });
        expect(faixa).toHaveTextContent('Continuar rascunho: Mesa de jantar');
        expect(faixa).toHaveTextContent('Salvo agora');
        expect(screen.getByRole('link', { name: 'Continuar' })).toHaveAttribute('href', '/adicionar/item/d7');
    });

    it('sem conseguir buscar o rascunho, mostra as opções normalmente', async () => {
        servico.buscarRascunho.mockRejectedValue(new Error('offline'));
        abrir();

        await vi.waitFor(() => expect(servico.buscarRascunho).toHaveBeenCalled());
        expect(screen.getByRole('link', { name: 'Cadastrar item' })).toBeInTheDocument();
        expect(screen.queryByRole('region', { name: 'Rascunho em andamento' })).not.toBeInTheDocument();
    });
});
