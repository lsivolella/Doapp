import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import CadastroDoacaoProvider from '../CadastroDoacaoProvider';
import PreviaAnuncio from '../PreviaAnuncio';
import { ALIMENTOS, doacao, foto, ROUPAS } from '../testes/dados';
import { useCadastroDoacao } from '../useCadastroDoacao';
import EtapaDetalhes from './EtapaDetalhes';

vi.mock('@/services/doacoes');
vi.mock('@/hooks/useCategorias', () => ({
    useCategorias: () => ({ categorias: [ROUPAS, ALIMENTOS], carregando: false, erro: null }),
}));

function Avancar() {
    const { continuar } = useCadastroDoacao();
    return <button type='button' onClick={() => void continuar()}>Continuar</button>;
}

function montar(rascunho = doacao({ titulo: 'Cesta básica', descricao: 'Arroz e feijão', fotos: [foto('f1')] })) {
    render(
        <CadastroDoacaoProvider rascunho={rascunho}>
            <EtapaDetalhes />
            <PreviaAnuncio />
            <Avancar />
        </CadastroDoacaoProvider>,
    );
}

describe('EtapaDetalhes', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('nome e descrição aparecem na prévia, com contador', async () => {
        montar(doacao({ fotos: [foto('f1')] }));

        await userEvent.type(screen.getByLabelText('Nome do item'), 'Cachecol vermelho');
        await userEvent.type(screen.getByLabelText('Descrição'), 'De lã');

        const previa = screen.getByRole('region', { name: 'Pré-visualização do anúncio' });
        expect(within(previa).getByRole('heading', { name: 'Cachecol vermelho' })).toBeInTheDocument();
        expect(within(previa).getByText('De lã')).toBeInTheDocument();
        expect(screen.getByText('17/90')).toBeInTheDocument();
    });

    it('exige nome e descrição ao avançar', async () => {
        montar(doacao({ fotos: [foto('f1')] }));

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

        expect(screen.getByLabelText('Nome do item')).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByLabelText('Nome do item')).toHaveAccessibleDescription('Dê um nome ao item com pelo menos 3 letras.');
        expect(screen.getByLabelText('Descrição')).toHaveAccessibleDescription('Conte um pouco sobre o item.');
    });

    it('mostra a validade só para alimentos', async () => {
        montar();

        await userEvent.click(screen.getByText('Roupas'));
        expect(screen.queryByLabelText('Data de validade')).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole('radio', { name: 'Alimentos' }));
        expect(screen.getByLabelText('Data de validade')).toBeEnabled();
    });

    it('"Não perecível" desativa e limpa a data de validade', async () => {
        montar();
        await userEvent.click(screen.getByRole('radio', { name: 'Alimentos' }));
        await userEvent.type(screen.getByLabelText('Data de validade'), '2099-12-31');

        await userEvent.click(screen.getByRole('switch', { name: 'Não perecível' }));

        expect(screen.getByLabelText('Data de validade')).toBeDisabled();
        expect(screen.getByLabelText('Data de validade')).toHaveValue('');
    });

    it('exige a validade de alimento perecível ao avançar', async () => {
        montar();
        await userEvent.click(screen.getByRole('radio', { name: 'Alimentos' }));

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

        expect(screen.getByLabelText('Data de validade'))
            .toHaveAccessibleDescription(expect.stringContaining('Informe a validade ou marque como não perecível.'));
    });

    it('exige a categoria ao avançar', async () => {
        montar();

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

        expect(screen.getByText('Escolha uma categoria.')).toBeInTheDocument();
    });

    it('escolhe uma condição, que aparece na prévia', async () => {
        montar();

        await userEvent.click(screen.getByRole('radio', { name: /Usado - Excelente/ }));
        await userEvent.click(screen.getByRole('radio', { name: /Recondicionado/ }));

        expect(screen.getByRole('radio', { name: /Recondicionado/ })).toBeChecked();
        expect(screen.getByRole('radio', { name: /Usado - Excelente/ })).not.toBeChecked();
        const previa = screen.getByRole('region', { name: 'Pré-visualização do anúncio' });
        expect(within(previa).getByText('Recondicionado')).toBeInTheDocument();
    });

    it('oferece as cinco condições', () => {
        montar();

        const nomes = screen.getAllByRole('radio').filter((radio) => radio.getAttribute('name') === 'condicao').map((radio) => radio.closest('label')?.textContent ?? '');
        expect(nomes).toEqual([
            expect.stringContaining('Novo'),
            expect.stringContaining('Usado - Excelente'),
            expect.stringContaining('Usado - Bom'),
            expect.stringContaining('Recondicionado'),
            expect.stringContaining('Com defeito ou avarias'),
        ]);
    });

    it('exige a condição ao avançar', async () => {
        montar();

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

        expect(screen.getByText('Conte em que estado o item está.')).toBeInTheDocument();
    });

    it('sugere tags da categoria escolhida', async () => {
        montar();
        await userEvent.click(screen.getByText('Roupas'));

        await userEvent.click(screen.getByRole('button', { name: 'Adicionar a tag inverno' }));

        expect(within(screen.getByRole('list', { name: 'Tags adicionadas' })).getByText('inverno')).toBeInTheDocument();
    });
});
