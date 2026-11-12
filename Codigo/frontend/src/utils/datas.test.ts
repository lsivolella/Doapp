import { describe, expect, it } from 'vitest';

import { tempoDesde } from './datas';

describe('tempoDesde', () => {
  const agora = new Date(2026, 10, 12, 15, 30);

  it('menos de um minuto é agora', () => {
    expect(tempoDesde(new Date(2026, 10, 12, 15, 29, 31), agora)).toBe('agora');
  });

  it('conta minutos dentro da mesma hora', () => {
    expect(tempoDesde(new Date(2026, 10, 12, 15, 1), agora)).toBe('há 29 min');
  });

  it('conta horas no mesmo dia', () => {
    expect(tempoDesde(new Date(2026, 10, 12, 9, 0), agora)).toBe('há 6 h');
  });

  it('mostra a hora quando foi ontem', () => {
    expect(tempoDesde(new Date(2026, 10, 11, 21, 40), agora)).toBe('ontem às 21:40');
  });

  it('mostra a data quando foi antes de ontem', () => {
    expect(tempoDesde(new Date(2026, 10, 9, 10, 0), agora)).toBe('em 09/11/2026');
  });

  it('aceita a data no formato da API', () => {
    expect(tempoDesde(new Date(2026, 10, 12, 15, 25).toISOString(), agora)).toBe('há 5 min');
  });
});
