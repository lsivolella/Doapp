import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TempoRealContext, type Ouvinte, type TempoReal } from '@/features/bate-papo/contextoTempoReal';
import { ApiError } from '@/services/api';
import * as conversas from '@/services/conversas';
import * as doacoes from '@/services/doacoes';
import type { Conversa as ConversaTipo, Mensagem } from '@/types/conversa';
import type { EventoBatePapo } from '@/types/eventoBatePapo';

import Conversa from './Conversa';

vi.mock('@/services/conversas');
vi.mock('@/services/doacoes');
vi.mock('@/features/autenticacao/useAutenticacao', () => ({ useAutenticacao: () => ({ situacao: 'logado' }) }));

const servico = vi.mocked(conversas);

function conversa(campos: Partial<ConversaTipo> = {}): ConversaTipo {
    return {
        id: 'c1',
        item: { tipo: 'DOACAO', id: 'd1', titulo: 'Berço de madeira', fotoUrl: null, situacao: 'DISPONIVEL' },
        outraPessoa: 'Gabriela',
        souAutor: false,
        ultimaMensagem: null,
        naoLidas: 0,
        reserva: null,
        dataInicio: '2026-11-09T12:00:00Z',
        atualizadaEm: '2026-11-09T12:00:00Z',
        ...campos,
    };
}

function mensagem(id: string, conteudo: string, campos: Partial<Mensagem> = {}): Mensagem {
    return { id, conteudo, enviadaEm: '2026-11-09T12:00:00Z', minha: false, lida: true, ...campos };
}

function abrir(tempoReal?: TempoReal) {
    const router = createMemoryRouter([{ path: '/bate-papo/:id', element: <Conversa /> }], {
        initialEntries: ['/bate-papo/c1'],
    });
    const pagina = <RouterProvider router={router} />;
    render(tempoReal ? <TempoRealContext.Provider value={tempoReal}>{pagina}</TempoRealContext.Provider> : pagina);
}

function tempoRealFalso() {
    const ouvintes = new Set<Ouvinte>();
    return {
        valor: { conectado: true, ouvir: (ouvinte: Ouvinte) => { ouvintes.add(ouvinte); return () => ouvintes.delete(ouvinte); } },
        emitir: (evento: EventoBatePapo) => act(() => ouvintes.forEach((ouvinte) => ouvinte(evento))),
    };
}

describe('Conversa', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servico.buscarConversa.mockResolvedValue(conversa());
        servico.listarConversas.mockResolvedValue([]);
        servico.listarMensagens.mockResolvedValue([]);
        servico.marcarComoLidas.mockResolvedValue(undefined);
        vi.mocked(doacoes).buscarDoacao.mockRejectedValue(new Error('sem rede'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('mostra a outra pessoa, o item e o aviso de segurança antes da primeira mensagem', async () => {
        servico.listarMensagens.mockResolvedValue([mensagem('m1', 'Oi! Ainda está disponível?', { minha: true })]);
        abrir();

        expect(await screen.findByRole('heading', { level: 1, name: 'Gabriela' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Doação: Berço de madeira' })).toHaveAttribute('href', '/doacoes/d1');
        const aviso = screen.getByRole('complementary', { name: 'Dicas de segurança' });
        const primeira = screen.getByText('Oi! Ainda está disponível?');
        expect(aviso.compareDocumentPosition(primeira) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('conversa vazia sugere a primeira mensagem para quem se interessou', async () => {
        servico.enviarMensagem.mockResolvedValue(mensagem('m1', 'Olá! O item ainda está disponível?', { minha: true, lida: false }));
        abrir();

        await userEvent.click(await screen.findByRole('button', { name: 'Olá! O item ainda está disponível?' }));
        await userEvent.click(screen.getByRole('button', { name: 'Enviar mensagem' }));

        expect(servico.enviarMensagem).toHaveBeenCalledWith('c1', 'Olá! O item ainda está disponível?');
        const lista = screen.getByRole('list', { name: 'Mensagens' });
        expect(within(lista).getByText('Olá! O item ainda está disponível?')).toBeInTheDocument();
        expect(within(lista).getByText('Enviada')).toBeInTheDocument();
        expect(screen.getByRole('textbox', { name: 'Mensagem' })).toHaveValue('');
    });

    it('Enter envia e Shift+Enter quebra a linha', async () => {
        servico.enviarMensagem.mockResolvedValue(mensagem('m1', 'Linha 1\nLinha 2', { minha: true }));
        abrir();

        const campo = await screen.findByRole('textbox', { name: 'Mensagem' });
        await userEvent.type(campo, 'Linha 1{Shift>}{Enter}{/Shift}Linha 2');
        expect(servico.enviarMensagem).not.toHaveBeenCalled();
        await userEvent.keyboard('{Enter}');

        expect(servico.enviarMensagem).toHaveBeenCalledWith('c1', 'Linha 1\nLinha 2');
    });

    it('se o envio falhar, mostra o erro e mantém o texto', async () => {
        servico.enviarMensagem.mockRejectedValue(new ApiError(400, 'Escreva uma mensagem.'));
        abrir();

        const campo = await screen.findByRole('textbox', { name: 'Mensagem' });
        await userEvent.type(campo, 'Oi');
        await userEvent.click(screen.getByRole('button', { name: 'Enviar mensagem' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Escreva uma mensagem.');
        expect(campo).toHaveValue('Oi');
    });

    it('marca como lidas as mensagens recebidas', async () => {
        servico.listarMensagens.mockResolvedValue([mensagem('m1', 'Oi, tudo bem?', { lida: false })]);
        abrir();

        expect(await screen.findByText('Oi, tudo bem?')).toBeInTheDocument();
        await vi.waitFor(() => expect(servico.marcarComoLidas).toHaveBeenCalledWith('c1'));
    });

    it('busca as mensagens novas de tempos em tempos a partir da última', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        servico.listarMensagens.mockResolvedValueOnce([mensagem('m1', 'Oi', { minha: true })]);
        servico.listarMensagens.mockResolvedValue([
            mensagem('m1', 'Oi', { minha: true }),
            mensagem('m2', 'Olá! Está sim.', { enviadaEm: '2026-11-09T12:01:00Z' }),
        ]);
        abrir();
        expect(await screen.findByText('Oi')).toBeInTheDocument();

        await act(() => vi.advanceTimersByTimeAsync(4_000));

        expect(servico.listarMensagens).toHaveBeenLastCalledWith('c1', '2026-11-09T12:00:00Z');
        expect(await screen.findByText('Olá! Está sim.')).toBeInTheDocument();
        expect(screen.getAllByText('Oi')).toHaveLength(1);
    });

    it('conversa de outras pessoas mostra que não existe', async () => {
        servico.buscarConversa.mockRejectedValue(new ApiError(404, 'Conversa não encontrada.'));
        abrir();

        expect(await screen.findByText('Não encontramos esta conversa.')).toBeInTheDocument();
    });
    it('mensagem nova chega na hora pelo tempo real, sem repetir', async () => {
        const tempoReal = tempoRealFalso();
        abrir(tempoReal.valor);
        await screen.findByRole('heading', { level: 1, name: 'Gabriela' });

        const nova = mensagem('m9', 'Pode ser amanhã às 10h?', { lida: false });
        tempoReal.emitir({ tipo: 'MENSAGEM', conversaId: 'c1', mensagem: nova });
        tempoReal.emitir({ tipo: 'MENSAGEM', conversaId: 'c1', mensagem: nova });
        tempoReal.emitir({ tipo: 'MENSAGEM', conversaId: 'outra', mensagem: mensagem('m10', 'De outra conversa') });

        const lista = screen.getByRole('list', { name: 'Mensagens' });
        expect(within(lista).getAllByText('Pode ser amanhã às 10h?')).toHaveLength(1);
        expect(screen.queryByText('De outra conversa')).not.toBeInTheDocument();
    });

    it('aviso de leitura marca as minhas mensagens como lidas na hora', async () => {
        servico.listarMensagens.mockResolvedValue([mensagem('m1', 'Oi!', { minha: true, lida: false })]);
        const tempoReal = tempoRealFalso();
        abrir(tempoReal.valor);
        expect(await screen.findByText('Enviada')).toBeInTheDocument();

        tempoReal.emitir({ tipo: 'LEITURA', conversaId: 'c1', mensagem: null });

        expect(await screen.findByText('Vista')).toBeInTheDocument();
    });
});
