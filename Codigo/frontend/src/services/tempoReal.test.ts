import { describe, expect, it } from 'vitest';

import { enderecoTempoReal } from './tempoReal';

describe('enderecoTempoReal', () => {
    it('usa o mesmo endereço do site, com wss no https', () => {
        expect(enderecoTempoReal({ protocol: 'http:', host: 'localhost:5173' }, '')).toBe('ws://localhost:5173/api/ws');
        expect(enderecoTempoReal({ protocol: 'https:', host: 'doapp.app' }, '')).toBe('wss://doapp.app/api/ws');
    });

    it('usa o endereço da API quando ela fica em outro domínio', () => {
        const site = { protocol: 'https:', host: 'doapp.onrender.com' };
        expect(enderecoTempoReal(site, 'https://doapp-api.onrender.com')).toBe('wss://doapp-api.onrender.com/api/ws');
        expect(enderecoTempoReal(site, 'http://localhost:8080')).toBe('ws://localhost:8080/api/ws');
    });
});
