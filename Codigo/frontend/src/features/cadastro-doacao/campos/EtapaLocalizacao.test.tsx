import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as cep from '@/services/cep';
import * as localizacao from '@/services/localizacao';
import type { FormaEntrega } from '@/types/doacao';

import CadastroDoacaoProvider from '../CadastroDoacaoProvider';
import { ALIMENTOS, doacao, foto, ROUPAS } from '../testes/dados';
import { useCadastroDoacao } from '../useCadastroDoacao';
import EtapaLocalizacao from './EtapaLocalizacao';

vi.mock('@/services/doacoes');
vi.mock('@/services/localizacao');
vi.mock('@/services/cep', async (original) => ({
    ...(await original<typeof cep>()),
    buscarCep: vi.fn(),
}));
vi.mock('@/features/autenticacao/useAutenticacao', () => ({
    useAutenticacao: () => ({ usuario: { localizacao: { bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG' } } }),
}));
vi.mock('@/hooks/useCategorias', () => ({
    useCategorias: () => ({ categorias: [ROUPAS, ALIMENTOS], carregando: false, erro: null }),
}));
vi.mock('../MapaAproximado', () => ({
    default: ({ centro, bairro }: { centro: { lat: number; lon: number }; bairro: string }) => (
        <p>Mapa de {bairro} em {centro.lat},{centro.lon}</p>
    ),
}));

const servico = vi.mocked(localizacao);

function Avancar() {
    const { continuar } = useCadastroDoacao();
    return <button type='button' onClick={() => void continuar()}>Continuar</button>;
}

function montar(local?: { bairro: string; cidade: string }, formasEntrega: FormaEntrega[] = ['A_COMBINAR']) {
    const rascunho = doacao({
        titulo: 'Cachecol', descricao: 'De lã', fotos: [foto('f1')], categoria: ROUPAS,
        condicao: 'USADO_BOM', formasEntrega, localizacao: local ?? null,
    });
    render(
        <CadastroDoacaoProvider rascunho={rascunho}>
            <EtapaLocalizacao />
            <Avancar />
        </CadastroDoacaoProvider>,
    );
}

async function limparLocal() {
    await userEvent.clear(screen.getByLabelText('Bairro'));
    await userEvent.clear(screen.getByLabelText('Cidade'));
}

function simularGeolocalizacao(getCurrentPosition: Geolocation['getCurrentPosition']) {
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } });
}

describe('EtapaLocalizacao', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servico.coordenadasDoBairro.mockResolvedValue({ lat: -19.9, lon: -43.9 });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('preenche bairro e cidade com a localização atual', async () => {
        simularGeolocalizacao((sucesso) => sucesso({ coords: { latitude: -19.91, longitude: -43.93 } } as GeolocationPosition));
        servico.bairroDasCoordenadas.mockResolvedValue({ bairro: 'Ipiranga', cidade: 'Belo Horizonte' });
        montar();

        await userEvent.click(screen.getByRole('button', { name: 'Usar minha localização atual' }));

        expect(await screen.findByDisplayValue('Ipiranga')).toBeInTheDocument();
        expect(screen.getByLabelText('Cidade')).toHaveValue('Belo Horizonte');
        expect(servico.bairroDasCoordenadas).toHaveBeenCalledWith({ lat: -19.91, lon: -43.93 });
    });

    it('preenche bairro e cidade pelo CEP', async () => {
        vi.mocked(cep.buscarCep).mockResolvedValue({
            tipo: 'encontrado', endereco: { bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG' },
        });
        montar();

        await userEvent.type(screen.getByLabelText(/CEP/), '30130010');

        expect(await screen.findByDisplayValue('Centro')).toBeInTheDocument();
        expect(screen.getByLabelText('Cidade')).toHaveValue('Belo Horizonte');
    });

    it('escolhe várias formas de entrega', async () => {
        montar(undefined, []);

        await userEvent.click(screen.getByRole('checkbox', { name: /A combinar/ }));
        await userEvent.click(screen.getByRole('checkbox', { name: /Ponto de encontro/ }));
        await userEvent.click(screen.getByRole('checkbox', { name: /A combinar/ }));

        expect(screen.getByRole('checkbox', { name: /Ponto de encontro/ })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: /A combinar/ })).not.toBeChecked();
    });

    it('mostra o prazo de 30 dias a partir de hoje', () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 9, 27, 10));
        montar();

        expect(screen.getByText('Disponível por 30 dias — até 26/11/2026')).toBeInTheDocument();
    });

    it('exige bairro, cidade e forma de entrega ao avançar', async () => {
        montar(undefined, []);
        await limparLocal();

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

        expect(screen.getByText('Informe o bairro.')).toBeInTheDocument();
        expect(screen.getByText('Informe a cidade.')).toBeInTheDocument();
        expect(screen.getByText('Escolha pelo menos uma forma de entrega.')).toBeInTheDocument();
    });

    it('já abre com o bairro e a cidade da conta', () => {
        montar();

        expect(screen.getByLabelText('Bairro')).toHaveValue('Savassi');
        expect(screen.getByLabelText('Cidade')).toHaveValue('Belo Horizonte');
        expect(screen.getByText('Usamos o bairro da sua conta. Se o item estiver em outro lugar, é só mudar.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Usar localização da conta' })).not.toBeInTheDocument();
    });

    it('não troca o local que o rascunho já tinha', () => {
        montar({ bairro: 'Ipiranga', cidade: 'Belo Horizonte' });

        expect(screen.getByLabelText('Bairro')).toHaveValue('Ipiranga');
    });

    it('depois de mudar o bairro, volta para o da conta pelo botão', async () => {
        montar();
        await userEvent.clear(screen.getByLabelText('Bairro'));
        await userEvent.type(screen.getByLabelText('Bairro'), 'Centro');

        await userEvent.click(screen.getByRole('button', { name: 'Usar localização da conta' }));

        expect(screen.getByLabelText('Bairro')).toHaveValue('Savassi');
        expect(screen.getByLabelText('Cidade')).toHaveValue('Belo Horizonte');
    });

    it('sem permissão, avisa e deixa digitar', async () => {
        simularGeolocalizacao((_sucesso, erro) => erro?.({ code: 1 } as GeolocationPositionError));
        montar();

        await userEvent.click(screen.getByRole('button', { name: 'Usar minha localização atual' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Sem permissão para usar sua localização.');
        expect(screen.getByLabelText('Bairro')).toBeEnabled();
    });

    it('mostra o mapa do bairro informado', async () => {
        montar({ bairro: 'Ipiranga', cidade: 'Belo Horizonte' });

        expect(screen.getByText('Procurando o bairro no mapa…')).toBeInTheDocument();
        expect(await screen.findByText('Mapa de Ipiranga em -19.9,-43.9', {}, { timeout: 2000 })).toBeInTheDocument();
        expect(servico.coordenadasDoBairro).toHaveBeenCalledWith({ bairro: 'Ipiranga', cidade: 'Belo Horizonte' });
    });

    it('bairro não encontrado não impede o cadastro', async () => {
        servico.coordenadasDoBairro.mockResolvedValue(null);
        montar({ bairro: 'Bairro inventado', cidade: 'Lugar nenhum' });

        expect(await screen.findByText(/Não achamos esse bairro no mapa/, {}, { timeout: 2000 })).toBeInTheDocument();
    });

    it('exige bairro e cidade ao avançar', async () => {
        montar();
        await limparLocal();

        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

        expect(screen.getByLabelText('Bairro')).toHaveAccessibleDescription('Informe o bairro.');
        expect(screen.getByLabelText('Cidade')).toHaveAccessibleDescription('Informe a cidade.');
    });
});
