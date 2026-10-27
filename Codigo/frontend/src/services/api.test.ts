import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { api, ApiError } from './api';

function resposta(status: number, corpo?: unknown) {
    return new Response(corpo === undefined ? null : JSON.stringify(corpo), { status });
}

describe('api', () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        fetchMock.mockReset();
    });

    it('envia o corpo como JSON', async () => {
        fetchMock.mockResolvedValue(resposta(200, { id: 'd1' }));

        const dados = await api<{ id: string }>('/doacoes', { method: 'POST', body: { titulo: 'Cachecol' } });

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe('/api/doacoes');
        expect(init?.body).toBe('{"titulo":"Cachecol"}');
        expect(init?.headers).toMatchObject({ 'Content-Type': 'application/json' });
        expect(dados).toEqual({ id: 'd1' });
    });

    it('envia FormData sem converter e sem forçar o Content-Type', async () => {
        fetchMock.mockResolvedValue(resposta(201, { id: 'f1' }));
        const formulario = new FormData();
        formulario.append('arquivo', new Blob(['x'], { type: 'image/jpeg' }), 'a.jpg');

        await api('/doacoes/d1/fotos', { method: 'POST', body: formulario });

        const [, init] = fetchMock.mock.calls[0];
        expect(init?.body).toBe(formulario);
        expect(init?.headers).not.toHaveProperty('Content-Type');
    });

    it('devolve undefined no 204', async () => {
        fetchMock.mockResolvedValue(resposta(204));

        await expect(api('/doacoes/rascunho')).resolves.toBeUndefined();
    });

    it('transforma o erro padronizado em ApiError com os campos', async () => {
        fetchMock.mockResolvedValue(resposta(400, {
            mensagem: 'Confira os campos destacados e tente de novo.',
            campos: [{ campo: 'titulo', mensagem: 'Dê um nome ao item com pelo menos 3 letras.' }],
        }));

        const erro = await api('/doacoes/d1/publicar', { method: 'POST' }).catch((e: unknown) => e);

        expect(erro).toBeInstanceOf(ApiError);
        expect((erro as ApiError).status).toBe(400);
        expect((erro as ApiError).erroDoCampo('titulo')).toBe('Dê um nome ao item com pelo menos 3 letras.');
    });

    it('avisa quando não há conexão', async () => {
        fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

        await expect(api('/categorias')).rejects.toMatchObject({ status: 0 });
    });
});
