import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import { sugestao } from '@/features/combinacao/testes/dados';
import { solicitacao } from '@/features/solicitacao/testes/dados';
import { ApiError } from '@/services/api';
import * as combinacoes from '@/services/combinacoes';
import * as conversas from '@/services/conversas';
import * as solicitacoes from '@/services/solicitacoes';
import type { Conversa } from '@/types/conversa';

import DetalheSolicitacao from './DetalheSolicitacao';

vi.mock('@/services/solicitacoes');
vi.mock('@/services/combinacoes');
vi.mock('@/services/conversas');
vi.mock('@/features/autenticacao/useAutenticacao');

const servico = vi.mocked(solicitacoes);
const servicoCombinacoes = vi.mocked(combinacoes);

function entrarComo(situacao: 'logado' | 'visitante') {
    vi.mocked(useAutenticacao).mockReturnValue({ situacao } as ReturnType<typeof useAutenticacao>);
}

function abrir() {
    const router = createMemoryRouter([
        { path: '/pedidos/:id', element: <DetalheSolicitacao /> },
        { path: '/bate-papo/:id', element: <p>Tela da conversa</p> },
    ], {
        initialEntries: ['/pedidos/s1'],
    });
    render(<RouterProvider router={router} />);
}

describe('DetalheSolicitacao', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servicoCombinacoes.listarSugestoes.mockResolvedValue([]);
        entrarComo('logado');
    });

    it('para quem está logado, as ações ficam acima da navegação inferior', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: true }));
        abrir();

        expect(await screen.findByRole('region', { name: 'Ações do pedido' })).toHaveClass('bottom-[calc(3.9rem+env(safe-area-inset-bottom))]');
    });

    it('para visitante, sem navegação inferior, as ações ficam no fim da tela', async () => {
        entrarComo('visitante');
        servico.buscarSolicitacao.mockResolvedValue(solicitacao());
        abrir();

        expect(await screen.findByRole('region', { name: 'Ações do pedido' })).toHaveClass('bottom-0');
    });

    it('o dono vê as doações compatíveis com o pedido', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: true }));
        servicoCombinacoes.listarSugestoes.mockResolvedValue([sugestao()]);
        abrir();

        const secao = await screen.findByRole('region', { name: 'Doações compatíveis' });
        expect(await within(secao).findByRole('link', { name: 'Cachecol vermelho' })).toBeInTheDocument();
        expect(servicoCombinacoes.listarSugestoes).toHaveBeenCalledWith('s1');
    });

    it('quem não é dono não vê nem busca sugestões', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: false }));
        abrir();

        await screen.findByRole('heading', { level: 1 });
        expect(screen.queryByRole('region', { name: 'Doações compatíveis' })).not.toBeInTheDocument();
        expect(servicoCombinacoes.listarSugestoes).not.toHaveBeenCalled();
    });

    it('pedido encerrado não mostra sugestões', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: true, situacao: 'CANCELADA' }));
        abrir();

        await screen.findByRole('heading', { level: 1 });
        expect(servicoCombinacoes.listarSugestoes).not.toHaveBeenCalled();
    });

    it('mostra o pedido com a urgência em destaque e sem dados de quem pediu', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao());
        abrir();

        expect(await screen.findByRole('heading', { level: 1, name: 'Roupas de frio para crianças' })).toBeInTheDocument();
        expect(screen.getByText('Urgente')).toBeInTheDocument();
        expect(screen.getByText('Roupas')).toBeInTheDocument();
        expect(screen.getAllByText(/Ipiranga, Belo Horizonte/).length).toBeGreaterThan(0);
        expect(screen.queryByText(/@|telefone:/i)).not.toBeInTheDocument();
        expect(screen.queryByRole('img', { name: /Foto de referência/ })).not.toBeInTheDocument();
    });

    it('mostra a foto de referência quando o pedido tem uma', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({
            fotos: [{ id: 'f1', url: '/api/fotos/s1/f1.jpg', tipo: 'image/jpeg', tamanho: 100 }],
        }));
        abrir();

        expect(await screen.findByRole('img', { name: 'Foto de referência: Roupas de frio para crianças' }))
            .toHaveAttribute('src', '/api/fotos/s1/f1.jpg');
    });

    it('para quem não é dono, não mostra editar nem cancelar', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: false }));
        abrir();

        const acoes = await screen.findByRole('region', { name: 'Ações do pedido' });
        expect(within(acoes).getByRole('button', { name: 'Oferecer ajuda' })).toBeEnabled();
        expect(screen.queryByRole('link', { name: 'Editar pedido' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).not.toBeInTheDocument();
    });

    it('"Oferecer ajuda" abre a conversa com quem fez o pedido', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: false }));
        vi.mocked(conversas).iniciarConversa.mockResolvedValue({ id: 'c1' } as Conversa);
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Oferecer ajuda' }));

        expect(vi.mocked(conversas).iniciarConversa).toHaveBeenCalledWith({ solicitacaoId: 's1' });
        expect(await screen.findByText('Tela da conversa')).toBeInTheDocument();
    });

    it('o dono edita e cancela, com confirmação antes', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: true }));
        servico.cancelarSolicitacao.mockResolvedValue(solicitacao({ souDono: true, situacao: 'CANCELADA' }));
        abrir();

        expect(await screen.findByRole('link', { name: 'Editar pedido' })).toHaveAttribute('href', '/pedidos/s1/editar');
        await userEvent.click(screen.getByRole('button', { name: 'Cancelar pedido' }));
        const dialogo = screen.getByRole('dialog', { name: 'Cancelar este pedido?' });
        expect(servico.cancelarSolicitacao).not.toHaveBeenCalled();

        await userEvent.click(within(dialogo).getByRole('button', { name: 'Sim, cancelar pedido' }));

        expect(await screen.findByText('Este pedido foi cancelado e não aparece mais para as pessoas.')).toBeInTheDocument();
        expect(servico.cancelarSolicitacao).toHaveBeenCalledWith('s1');
        expect(screen.queryByRole('link', { name: 'Editar pedido' })).not.toBeInTheDocument();
    });

    it('o dono exclui o pedido sem apagar e vê o caminho para reativar', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: true }));
        servico.excluirSolicitacao.mockResolvedValue(solicitacao({ souDono: true, deletadoEm: '2026-12-03T12:00:00Z' }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Excluir pedido' }));
        const dialogo = screen.getByRole('dialog', { name: 'Excluir este pedido?' });
        await userEvent.click(within(dialogo).getByRole('button', { name: 'Sim, excluir pedido' }));

        expect(servico.excluirSolicitacao).toHaveBeenCalledWith('s1');
        expect(await screen.findByText('Você excluiu este pedido. Ele não aparece para as pessoas.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Ver itens excluídos' })).toHaveAttribute('href', '/itens-excluidos');
        expect(screen.queryByRole('link', { name: 'Editar pedido' })).not.toBeInTheDocument();
    });

    it('manter o pedido fecha a confirmação sem cancelar', async () => {
        servico.buscarSolicitacao.mockResolvedValue(solicitacao({ souDono: true }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Cancelar pedido' }));
        await userEvent.click(screen.getByRole('button', { name: 'Manter pedido' }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(servico.cancelarSolicitacao).not.toHaveBeenCalled();
    });

    it('mostra o erro se o pedido não existir', async () => {
        servico.buscarSolicitacao.mockRejectedValue(new ApiError(404, 'Pedido não encontrado.'));
        abrir();

        expect(await screen.findByRole('alert')).toHaveTextContent('Não encontramos este pedido');
    });
});
