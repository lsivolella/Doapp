import { afterEach, describe, expect, it, vi } from 'vitest';

import { buscarCep, formatarCep } from './cep';

function responder(status: number, corpo: unknown = {}) {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(corpo), { status }));
    vi.stubGlobal('fetch', fetch);
    return fetch;
}

describe('cep', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('formata com o hífen e ignora o que não é número', () => {
        expect(formatarCep('30130')).toBe('30130');
        expect(formatarCep('301300')).toBe('30130-0');
        expect(formatarCep('30.130-010 extra 99')).toBe('30130-010');
    });

    it('busca na BrasilAPI e devolve bairro, cidade e UF', async () => {
        const fetch = responder(200, { cep: '30130010', state: 'MG', city: 'Belo Horizonte', neighborhood: 'Centro', street: 'Praça Sete' });

        await expect(buscarCep('30130-010')).resolves.toEqual({
            tipo: 'encontrado', endereco: { bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG' },
        });
        expect(fetch.mock.calls[0][0]).toBe('https://brasilapi.com.br/api/cep/v2/30130010');
    });

    it('CEP de cidade pequena pode vir sem bairro', async () => {
        responder(200, { state: 'MG', city: 'Moeda' });

        await expect(buscarCep('35470000')).resolves.toEqual({
            tipo: 'encontrado', endereco: { bairro: '', cidade: 'Moeda', uf: 'MG' },
        });
    });

    it('404 é CEP que não existe e erro de rede não trava', async () => {
        responder(404);
        await expect(buscarCep('00000000')).resolves.toEqual({ tipo: 'nao-encontrado' });

        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
        await expect(buscarCep('30130010')).resolves.toEqual({ tipo: 'indisponivel' });
    });
});
