import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { doacao } from '@/features/cadastro-doacao/testes/dados';
import * as doacoes from '@/services/doacoes';
import * as reservas from '@/services/reservas';
import type { Conversa } from '@/types/conversa';
import type { Reserva } from '@/types/reserva';

import AvisoInteresse from './AvisoInteresse';

vi.mock('@/services/doacoes');
vi.mock('@/services/reservas');

const servicoDoacoes = vi.mocked(doacoes);
const servicoReservas = vi.mocked(reservas);

function conversa(campos: Partial<Conversa> = {}): Conversa {
    return {
        id: 'c1',
        item: { tipo: 'DOACAO', id: 'd1', titulo: 'Carrinho de bebê', fotoUrl: null, situacao: 'DISPONIVEL' },
        outraPessoa: 'Maria',
        souAutor: false,
        ultimaMensagem: null,
        naoLidas: 0,
        reserva: null,
        dataInicio: '2026-11-24T12:00:00Z',
        atualizadaEm: '2026-11-24T12:00:00Z',
        ...campos,
    };
}

describe('AvisoInteresse', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servicoDoacoes.buscarDoacao.mockResolvedValue(doacao({ situacao: 'DISPONIVEL', souDoador: false, minhaReserva: null }));
    });

    it('avisa que conversar não reserva e registra o interesse pelo próprio aviso', async () => {
        servicoReservas.pedirItem.mockResolvedValue({ id: 'r1' } as Reserva);
        render(<AvisoInteresse conversa={conversa()} />);

        expect(await screen.findByText('Você ainda não demonstrou interesse')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Quero este item' }));

        expect(servicoReservas.pedirItem).toHaveBeenCalledWith('d1');
        expect(await screen.findByRole('status')).toHaveTextContent('Interesse registrado.');
    });

    it('mostra o erro da API sem esconder o botão', async () => {
        const { ApiError } = await import('@/services/api');
        servicoReservas.pedirItem.mockRejectedValue(new ApiError(409, 'Esta doação não está mais disponível.', []));
        render(<AvisoInteresse conversa={conversa()} />);

        await userEvent.click(await screen.findByRole('button', { name: 'Quero este item' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Esta doação não está mais disponível.');
    });

    it('não aparece para quem já demonstrou interesse', async () => {
        servicoDoacoes.buscarDoacao.mockResolvedValue(doacao({ situacao: 'DISPONIVEL', minhaReserva: { id: 'r1', situacao: 'PENDENTE' } }));
        render(<AvisoInteresse conversa={conversa()} />);

        await vi.waitFor(() => expect(servicoDoacoes.buscarDoacao).toHaveBeenCalled());
        expect(screen.queryByText('Você ainda não demonstrou interesse')).not.toBeInTheDocument();
    });

    it('não consulta a doação no pedido de ajuda, para o doador nem quando já há reserva na conversa', () => {
        render(<AvisoInteresse conversa={conversa({ item: { tipo: 'SOLICITACAO', id: 's1', titulo: 'Fraldas', fotoUrl: null, situacao: 'ABERTA' } })} />);
        render(<AvisoInteresse conversa={conversa({ souAutor: true })} />);
        render(<AvisoInteresse conversa={conversa({ reserva: { id: 'r1', situacao: 'PENDENTE' } })} />);

        expect(servicoDoacoes.buscarDoacao).not.toHaveBeenCalled();
    });
});
