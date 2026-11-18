import { afterEach, describe, expect, it, vi } from 'vitest';

import { cnpjValido, consultarCnpj, formatarCnpj } from './cnpj';

function responder(status: number, corpo: unknown = {}) {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(corpo), { status }));
    vi.stubGlobal('fetch', fetch);
    return fetch;
}

describe('cnpj', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('formata enquanto a pessoa digita', () => {
        expect(formatarCnpj('11')).toBe('11');
        expect(formatarCnpj('11222')).toBe('11.222');
        expect(formatarCnpj('11222333')).toBe('11.222.333');
        expect(formatarCnpj('112223330001')).toBe('11.222.333/0001');
        expect(formatarCnpj('11222333000181999')).toBe('11.222.333/0001-81');
    });

    it('confere os dígitos verificadores', () => {
        expect(cnpjValido('11.222.333/0001-81')).toBe(true);
        expect(cnpjValido('33000167000101')).toBe(true);
        expect(cnpjValido('11222333000182')).toBe(false);
        expect(cnpjValido('11111111111111')).toBe(false);
        expect(cnpjValido('1122233300018')).toBe(false);
    });

    it('consulta a BrasilAPI só com os números e lê a situação', async () => {
        const fetch = responder(200, { razao_social: 'BAZAR SAO JOSE', situacao_cadastral: 2 });

        await expect(consultarCnpj('11.222.333/0001-81')).resolves.toEqual({
            tipo: 'encontrado', razaoSocial: 'BAZAR SAO JOSE', ativa: true,
        });
        expect(fetch.mock.calls[0][0]).toBe('https://brasilapi.com.br/api/cnpj/v1/11222333000181');
    });

    it('CNPJ baixado vem como não ativo', async () => {
        responder(200, { razao_social: 'ANTIGA ONG', situacao_cadastral: 8 });

        await expect(consultarCnpj('11222333000181')).resolves.toMatchObject({ ativa: false });
    });

    it('404 é CNPJ que a Receita não conhece', async () => {
        responder(404);

        await expect(consultarCnpj('11222333000181')).resolves.toEqual({ tipo: 'nao-encontrado' });
    });

    it('erro do servidor ou sem internet não trava ninguém', async () => {
        responder(500);
        await expect(consultarCnpj('11222333000181')).resolves.toEqual({ tipo: 'indisponivel' });

        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
        await expect(consultarCnpj('11222333000181')).resolves.toEqual({ tipo: 'indisponivel' });
    });
});
