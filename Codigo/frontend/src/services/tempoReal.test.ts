import { describe, expect, it } from 'vitest';

import { enderecoTempoReal } from './tempoReal';

describe('enderecoTempoReal', () => {
    it('usa o mesmo endereço do site, com wss no https', () => {
        expect(enderecoTempoReal({ protocol: 'http:', host: 'localhost:5173' })).toBe('ws://localhost:5173/api/ws');
        expect(enderecoTempoReal({ protocol: 'https:', host: 'doapp.app' })).toBe('wss://doapp.app/api/ws');
    });
});
