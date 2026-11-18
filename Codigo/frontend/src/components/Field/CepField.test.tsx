import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as cep from '@/services/cep';

import CepField from './CepField';

vi.mock('@/services/cep', async (original) => ({
    ...(await original<typeof cep>()),
    buscarCep: vi.fn(),
}));

const buscar = vi.mocked(cep.buscarCep);

describe('CepField', () => {
    beforeEach(() => vi.resetAllMocks());

    it('com 8 números busca e entrega bairro, cidade e UF', async () => {
        buscar.mockResolvedValue({ tipo: 'encontrado', endereco: { bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG' } });
        const onEncontrar = vi.fn();
        render(<CepField onEncontrar={onEncontrar} />);

        await userEvent.type(screen.getByLabelText(/CEP/), '30130010');

        expect(screen.getByLabelText(/CEP/)).toHaveValue('30130-010');
        expect(await screen.findByText(/Encontramos: Centro, Belo Horizonte - MG/)).toBeInTheDocument();
        expect(onEncontrar).toHaveBeenCalledWith({ bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG' });
        expect(buscar).toHaveBeenCalledTimes(1);
    });

    it('sem bairro no CEP, pede para a pessoa informar', async () => {
        buscar.mockResolvedValue({ tipo: 'encontrado', endereco: { bairro: '', cidade: 'Moeda', uf: 'MG' } });
        render(<CepField onEncontrar={vi.fn()} />);

        await userEvent.type(screen.getByLabelText(/CEP/), '35470000');

        expect(await screen.findByText(/Agora informe o seu bairro/)).toBeInTheDocument();
    });

    it('CEP inexistente mostra erro e não preenche nada', async () => {
        buscar.mockResolvedValue({ tipo: 'nao-encontrado' });
        const onEncontrar = vi.fn();
        render(<CepField onEncontrar={onEncontrar} />);

        await userEvent.type(screen.getByLabelText(/CEP/), '00000000');

        expect(await screen.findByText(/Não encontramos esse CEP/)).toBeInTheDocument();
        expect(onEncontrar).not.toHaveBeenCalled();
    });

    it('não busca enquanto o CEP está incompleto', async () => {
        render(<CepField onEncontrar={vi.fn()} />);

        await userEvent.type(screen.getByLabelText(/CEP/), '3013');

        expect(buscar).not.toHaveBeenCalled();
    });
});
