import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AutenticacaoProvider from '@/features/autenticacao/AutenticacaoProvider';
import { salvarSessao } from '@/features/autenticacao/sessaoSalva';
import { usuario } from '@/features/autenticacao/testes/dados';
import { ApiError } from '@/services/api';
import * as autenticacao from '@/services/autenticacao';
import * as cep from '@/services/cep';
import * as conta from '@/services/conta';
import type { Usuario } from '@/types/autenticacao';

import Conta from './Conta';

vi.mock('@/services/autenticacao');
vi.mock('@/services/conta');
vi.mock('@/services/cep', async (original) => ({
    ...(await original<typeof cep>()),
    buscarCep: vi.fn(),
}));

const servicoAuth = vi.mocked(autenticacao);
const servico = vi.mocked(conta);

function abrir(atual: Usuario = usuario()) {
    servicoAuth.buscarUsuarioAtual.mockResolvedValue(atual);
    const router = createMemoryRouter(
        [{ path: '/conta', element: <Conta /> }, { path: '/', element: <p>Início</p> }],
        { initialEntries: ['/conta'] },
    );
    render(<AutenticacaoProvider><RouterProvider router={router} /></AutenticacaoProvider>);
    return router;
}

describe('Conta', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        salvarSessao({ token: 't1', expiraEm: '2099-01-01T00:00:00Z' }, true);
        servicoAuth.sair.mockResolvedValue(undefined);
    });

    it('salva os dados e mostra a confirmação', async () => {
        servico.atualizar.mockResolvedValue(usuario({ nome: 'Maria Souza' }));
        abrir();

        const nome = await screen.findByLabelText('Nome');
        await userEvent.clear(nome);
        await userEvent.type(nome, 'Maria Souza');
        await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));

        expect(servico.atualizar).toHaveBeenCalledWith({
            nome: 'Maria Souza', telefone: '31999998888', bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG',
        });
        expect(await screen.findByRole('status')).toHaveTextContent('Seus dados foram atualizados.');
    });

    it('instituição também envia o responsável e o tipo', async () => {
        servico.atualizar.mockImplementation(async (dados) => usuario({ tipo: 'INSTITUICAO', nome: dados.nome }));
        abrir(usuario({
            tipo: 'INSTITUICAO',
            nome: 'Bazar da Paróquia',
            instituicao: { tipoInstituicao: 'RECEPTORA', responsavel: 'Aparecida', cnpj: null },
        }));

        await userEvent.click(await screen.findByRole('radio', { name: 'Recebe e faz doações' }));
        await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));

        expect(servico.atualizar).toHaveBeenCalledWith(expect.objectContaining({
            nome: 'Bazar da Paróquia', responsavel: 'Aparecida', tipoInstituicao: 'AMBAS',
        }));
    });

    it('o CEP preenche bairro, cidade e UF', async () => {
        vi.mocked(cep.buscarCep).mockResolvedValue({
            tipo: 'encontrado', endereco: { bairro: 'Centro', cidade: 'Contagem', uf: 'MG' },
        });
        servico.atualizar.mockResolvedValue(usuario());
        abrir();

        await userEvent.type(await screen.findByLabelText(/CEP/), '32010000');

        expect(await screen.findByLabelText('Bairro')).toHaveValue('Centro');
        expect(screen.getByLabelText('Cidade')).toHaveValue('Contagem');
        await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));
        expect(servico.atualizar).toHaveBeenCalledWith(expect.objectContaining({ bairro: 'Centro', cidade: 'Contagem', uf: 'MG' }));
        expect(servico.atualizar.mock.calls[0][0]).not.toHaveProperty('cep');
    });

    it('instituição verificada vê o selo com a razão social', async () => {
        abrir(usuario({
            tipo: 'INSTITUICAO',
            nome: 'Bazar da Paróquia',
            instituicao: {
                tipoInstituicao: 'RECEPTORA', responsavel: 'Aparecida', cnpj: '11222333000181',
                razaoSocial: 'BAZAR SAO JOSE', verificacao: 'VERIFICADO', verificadoEm: '2026-11-16T12:00:00Z',
            },
        }));

        expect(await screen.findByText('Instituição verificada.')).toBeInTheDocument();
        expect(screen.getByText(/Razão social: BAZAR SAO JOSE/)).toBeInTheDocument();
        expect(screen.getByLabelText(/CNPJ/)).toHaveValue('11.222.333/0001-81');
    });

    it('CNPJ pendente avisa que o selo vem sozinho depois', async () => {
        abrir(usuario({
            tipo: 'INSTITUICAO',
            nome: 'Bazar da Paróquia',
            instituicao: { tipoInstituicao: 'RECEPTORA', responsavel: 'Aparecida', cnpj: '11222333000181', verificacao: 'PENDENTE' },
        }));

        expect(await screen.findByText(/Ainda estamos conferindo o CNPJ/)).toBeInTheDocument();
    });

    it('senha atual errada aparece no campo, sem desconectar', async () => {
        servico.alterarSenha.mockRejectedValue(new ApiError(400, 'Confira os campos destacados e tente de novo.', [
            { campo: 'senhaAtual', mensagem: 'A senha atual está incorreta.' },
        ]));
        abrir();

        await userEvent.type(await screen.findByLabelText('Senha atual'), 'errada123');
        await userEvent.type(screen.getByLabelText('Nova senha'), 'novasenha456');
        await userEvent.click(screen.getByRole('button', { name: 'Alterar senha' }));

        expect(await screen.findByText('A senha atual está incorreta.')).toBeInTheDocument();
        expect(screen.getByLabelText('Senha atual')).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByRole('heading', { name: 'Dados da conta' })).toBeInTheDocument();
    });

    it('só exclui depois de digitar EXCLUIR e volta para o início', async () => {
        servico.excluir.mockResolvedValue(undefined);
        const router = abrir();

        const excluir = await screen.findByRole('button', { name: 'Excluir minha conta' });
        expect(excluir).toBeDisabled();

        await userEvent.type(screen.getByLabelText('Para confirmar, digite EXCLUIR'), 'EXCLUIR');
        await userEvent.click(excluir);

        expect(servico.excluir).toHaveBeenCalled();
        expect(servicoAuth.sair).toHaveBeenCalled();
        await vi.waitFor(() => expect(router.state.location.pathname).toBe('/'));
    });
});
