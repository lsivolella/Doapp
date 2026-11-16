import { describe, expect, it } from 'vitest';

import { linkCompartilhavel, linkWhatsApp, textoCompartilhado } from './mensagem';

const doacao = { tipo: 'doacao' as const, id: 'd1', titulo: 'Berço de madeira', localizacao: { bairro: 'Ipiranga', cidade: 'Belo Horizonte' } };
const pedido = { tipo: 'pedido' as const, id: 'p1', titulo: 'Roupas de frio', localizacao: { bairro: 'Barreiro', cidade: null } };

describe('mensagem de compartilhamento', () => {
    it('o link passa pela prévia da API, que mostra foto e título no WhatsApp', () => {
        expect(linkCompartilhavel(doacao, 'https://doapp.app')).toBe('https://doapp.app/api/compartilhar/doacoes/d1');
        expect(linkCompartilhavel(pedido, 'https://doapp.app')).toBe('https://doapp.app/api/compartilhar/pedidos/p1');
    });

    it('o texto tem tom acolhedor e só o bairro e a cidade', () => {
        expect(textoCompartilhado(doacao)).toBe('Olha essa doação no Doapp: Berço de madeira, em Ipiranga, Belo Horizonte. É de graça!');
        expect(textoCompartilhado(pedido)).toBe('Alguém em Barreiro precisa de: Roupas de frio. Você pode ajudar pelo Doapp?');
        expect(textoCompartilhado({ ...doacao, localizacao: null })).toBe('Olha essa doação no Doapp: Berço de madeira. É de graça!');
    });

    it('o link do WhatsApp leva o texto e o endereço juntos', () => {
        const url = new URL(linkWhatsApp(doacao, 'https://doapp.app'));

        expect(url.origin).toBe('https://wa.me');
        expect(url.searchParams.get('text')).toBe(
            'Olha essa doação no Doapp: Berço de madeira, em Ipiranga, Belo Horizonte. É de graça! https://doapp.app/api/compartilhar/doacoes/d1',
        );
    });
});
