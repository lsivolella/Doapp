import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as doacoes from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

import CadastroDoacaoProvider from '../CadastroDoacaoProvider';
import PreviaAnuncio from '../PreviaAnuncio';
import { ALIMENTOS, doacao, foto, ROUPAS } from '../testes/dados';
import { useCadastroDoacao } from '../useCadastroDoacao';
import EtapaFotos from './EtapaFotos';

vi.mock('@/services/doacoes');
vi.mock('@/hooks/useCategorias', () => ({
    useCategorias: () => ({ categorias: [ROUPAS, ALIMENTOS], carregando: false, erro: null }),
}));

const servico = vi.mocked(doacoes);

function montar(rascunho?: Doacao) {
    render(
        <CadastroDoacaoProvider rascunho={rascunho}>
            <EtapaFotos />
            <PreviaAnuncio />
        </CadastroDoacaoProvider>,
    );
}

describe('EtapaFotos', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servico.criarRascunho.mockResolvedValue(doacao());
    });

    it('envia as fotos escolhidas e marca a primeira como capa', async () => {
        servico.enviarFoto.mockImplementation(async (_id, arquivo) => foto(arquivo.name));
        montar();

        await userEvent.upload(screen.getByTestId('seletor-fotos'), [
            new File(['a'], 'a', { type: 'image/jpeg' }),
            new File(['b'], 'b', { type: 'image/png' }),
        ]);

        const lista = await screen.findByRole('list', { name: 'Fotos adicionadas' });
        await waitFor(() => expect(within(lista).getAllByRole('img')).toHaveLength(2));
        expect(within(lista).getByText('Capa')).toBeInTheDocument();
        expect(within(lista).getByRole('img', { name: 'Foto 1 (capa)' })).toHaveAttribute('src', '/api/fotos/d1/a.jpg');
        expect(servico.criarRascunho).toHaveBeenCalledOnce();
    });

    it('troca a capa e remove fotos', async () => {
        servico.removerFoto.mockResolvedValue(undefined);
        montar(doacao({ fotos: [foto('a'), foto('b')] }));

        await userEvent.click(screen.getByRole('button', { name: 'Usar a foto 2 como capa' }));
        expect(screen.getByRole('img', { name: 'Foto 1 (capa)' })).toHaveAttribute('src', '/api/fotos/d1/b.jpg');

        await userEvent.click(screen.getByRole('button', { name: 'Remover a foto 2' }));
        await waitFor(() => expect(screen.getAllByRole('img', { name: /Foto/ })).toHaveLength(1));
        expect(servico.removerFoto).toHaveBeenCalledWith('d1', 'a');
    });

    it('avança sem fotos, salvando o rascunho para adicionar a foto depois', async () => {
        function Avancar() {
            const { continuar } = useCadastroDoacao();
            return <button type='button' onClick={() => void continuar()}>Continuar</button>;
        }
        render(
            <CadastroDoacaoProvider>
                <EtapaFotos />
                <Avancar />
            </CadastroDoacaoProvider>,
        );

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

        expect(screen.getByText(/Sem a foto agora\? Continue e adicione antes de publicar/)).toBeInTheDocument();
        await waitFor(() => expect(servico.criarRascunho).toHaveBeenCalled());
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
