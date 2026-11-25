import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AutenticacaoProvider from '@/features/autenticacao/AutenticacaoProvider';
import { salvarSessao } from '@/features/autenticacao/sessaoSalva';
import { usuario } from '@/features/autenticacao/testes/dados';
import { doacao } from '@/features/cadastro-doacao/testes/dados';
import { solicitacao } from '@/features/solicitacao/testes/dados';
import * as autenticacao from '@/services/autenticacao';
import * as perfil from '@/services/perfil';
import type { Perfil as DadosPerfil } from '@/types/perfil';
import type { Reserva } from '@/types/reserva';

import Perfil from './Perfil';

vi.mock('@/services/autenticacao');
vi.mock('@/services/perfil');

const servicoAuth = vi.mocked(autenticacao);
const servico = vi.mocked(perfil);

const reserva: Reserva = {
    id: 'r1',
    doacaoId: 'd9',
    doacaoTitulo: 'Cadeira de rodas',
    situacao: 'CONFIRMADA',
    receptorNome: null,
    criadaEm: '2026-11-06T12:00:00Z',
    atualizadaEm: '2026-11-06T12:00:00Z',
    confirmadaEm: '2026-11-06T12:00:00Z',
    entregueEm: null,
    encerradaEm: null,
    conversaId: null,
    souDoador: false,
    souReceptor: true,
};

function dados(): DadosPerfil {
    return {
        contadores: { doando: 2, doados: 0, pedindo: 2, recebidos: 0 },
        doando: [
            doacao({ id: 'd1', titulo: 'Cachecol vermelho', situacao: 'DISPONIVEL', totalPedidos: 2, localizacao: { bairro: 'Savassi', cidade: 'Belo Horizonte' } }),
            doacao({ id: 'd2', titulo: 'Casaco de lã', situacao: 'RESERVADA' }),
        ],
        doados: [],
        pedindo: { solicitacoes: [solicitacao({ id: 's1', titulo: 'Preciso de um berço' })], reservas: [reserva] },
        recebidos: { solicitacoes: [], reservas: [] },
    };
}

function abrir(caminho = '/voce') {
    const router = createMemoryRouter([{ path: '/voce', element: <Perfil /> }], { initialEntries: [caminho] });
    render(<AutenticacaoProvider><RouterProvider router={router} /></AutenticacaoProvider>);
    return router;
}

describe('Perfil', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        salvarSessao({ token: 't1', expiraEm: '2099-01-01T00:00:00Z' }, true);
        servicoAuth.buscarUsuarioAtual.mockResolvedValue(usuario());
        servico.buscarPerfil.mockResolvedValue(dados());
    });

    it('mostra os contadores nas abas e abre em "Doando"', async () => {
        abrir();

        const doando = await screen.findByRole('tab', { name: 'Doando (2)' });
        expect(doando).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('tab', { name: 'Doados (0)' })).toBeInTheDocument();
        const painel = screen.getByRole('tabpanel');
        expect(within(painel).getAllByRole('link')).toHaveLength(2);
        expect(within(painel).getByText('Reservada')).toBeInTheDocument();
    });

    it('mostra quantas pessoas querem cada doação e leva direto à lista de interessados', async () => {
        abrir();

        const cartao = await screen.findByRole('link', { name: /Cachecol vermelho/ });
        expect(within(cartao).getByText('2 interessados')).toBeInTheDocument();
        expect(within(cartao).getByText('Savassi')).toBeInTheDocument();
        expect(cartao).toHaveAttribute('href', '/doacoes/d1#interessados');
        expect(screen.getByRole('link', { name: /Casaco de lã/ })).toHaveAttribute('href', '/doacoes/d2');
    });

    it('o contador de "Pedindo" bate com os itens da aba', async () => {
        const router = abrir();

        await userEvent.click(await screen.findByRole('tab', { name: 'Pedindo (2)' }));

        const painel = screen.getByRole('tabpanel');
        expect(within(painel).getAllByRole('link')).toHaveLength(2);
        expect(within(painel).getByRole('link', { name: /Cadeira de rodas/ })).toHaveAttribute('href', '/reservas/r1');
        expect(within(painel).getByText('Reserva confirmada')).toBeInTheDocument();
        expect(within(painel).getByRole('link', { name: /Preciso de um berço/ })).toHaveAttribute('href', '/pedidos/s1');
        expect(router.state.location.search).toBe('?aba=pedindo');
    });

    it('aba vazia mostra uma mensagem', async () => {
        abrir('/voce?aba=doados');

        expect(await screen.findByText('Suas doações entregues aparecem aqui.')).toBeInTheDocument();
    });

    it('as setas do teclado trocam de aba', async () => {
        abrir();

        await userEvent.click(await screen.findByRole('tab', { name: 'Doando (2)' }));
        await userEvent.keyboard('{ArrowRight}');

        expect(screen.getByRole('tab', { name: 'Doados (0)' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('tab', { name: 'Doados (0)' })).toHaveFocus();
    });
});
