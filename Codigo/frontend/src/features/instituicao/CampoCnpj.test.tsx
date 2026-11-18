import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import CampoCnpj from './CampoCnpj';
import * as cnpj from './cnpj';

vi.mock('./cnpj', async (original) => ({
    ...(await original<typeof cnpj>()),
    consultarCnpj: vi.fn(),
}));

const consultar = vi.mocked(cnpj.consultarCnpj);

function Formulario() {
    const [valor, setValor] = useState('');
    return <CampoCnpj value={valor} onChange={setValor} />;
}

describe('CampoCnpj', () => {
    beforeEach(() => vi.resetAllMocks());

    it('aplica a máscara e mostra a razão social de um CNPJ ativo', async () => {
        consultar.mockResolvedValue({ tipo: 'encontrado', razaoSocial: 'BAZAR SAO JOSE', ativa: true });
        render(<Formulario />);

        await userEvent.type(screen.getByLabelText(/CNPJ/), '11222333000181');

        expect(screen.getByLabelText(/CNPJ/)).toHaveValue('11.222.333/0001-81');
        expect(await screen.findByText(/Encontramos: BAZAR SAO JOSE/)).toBeInTheDocument();
        expect(screen.getByText(/vai ganhar o selo de verificada/)).toBeInTheDocument();
    });

    it('avisa sem travar quando o CNPJ não está ativo', async () => {
        consultar.mockResolvedValue({ tipo: 'encontrado', razaoSocial: 'ANTIGA ONG', ativa: false });
        render(<Formulario />);

        await userEvent.type(screen.getByLabelText(/CNPJ/), '11222333000181');

        expect(await screen.findByText(/não está ativo na Receita/)).toBeInTheDocument();
    });

    it('dígitos errados mostram o erro sem consultar', async () => {
        render(<Formulario />);

        await userEvent.type(screen.getByLabelText(/CNPJ/), '11222333000182');

        expect(screen.getByText(cnpj.CNPJ_INVALIDO)).toBeInTheDocument();
        expect(consultar).not.toHaveBeenCalled();
    });

    it('CNPJ que a Receita não conhece aparece como erro', async () => {
        consultar.mockResolvedValue({ tipo: 'nao-encontrado' });
        render(<Formulario />);

        await userEvent.type(screen.getByLabelText(/CNPJ/), '11222333000181');

        expect(await screen.findByText(/Não encontramos esse CNPJ/)).toBeInTheDocument();
    });

    it('com a BrasilAPI fora do ar, deixa seguir', async () => {
        consultar.mockResolvedValue({ tipo: 'indisponivel' });
        render(<Formulario />);

        await userEvent.type(screen.getByLabelText(/CNPJ/), '11222333000181');

        expect(await screen.findByText(/Pode seguir/)).toBeInTheDocument();
    });
});
