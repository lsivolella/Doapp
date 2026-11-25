import { describe, expect, it } from 'vitest';

import type { Notificacao } from '@/types/notificacao';

import { grupoDa, quando, rotuloDaAcao } from './formatos';

const AGORA = new Date(2026, 10, 12, 15, 0);

function em(dias: number, horas = 0, minutos = 0) {
  return new Date(2026, 10, 12 - dias, 15 - horas, -minutos).toISOString();
}

describe('formatos das notificações', () => {
  it('agrupa em hoje, esta semana e anteriores', () => {
    expect(grupoDa(em(0, 3), AGORA)).toBe('Hoje');
    expect(grupoDa(em(2), AGORA)).toBe('Esta semana');
    expect(grupoDa(em(10), AGORA)).toBe('Anteriores');
  });

  it('mostra minutos, hora, dia da semana ou data', () => {
    expect(quando(em(0, 0, 5), AGORA)).toBe('há 5 min');
    expect(quando(em(0, 2), AGORA)).toBe('13:00');
    expect(quando(em(2), AGORA)).toBe('ter');
    expect(quando(em(10), AGORA)).toBe('02/11');
  });

  it('escolhe o rótulo da ação pelo destino', () => {
    const base = { tipo: 'STATUS', link: '/reservas/r1' } as Notificacao;
    expect(rotuloDaAcao(base)).toBe('Ver detalhes');
    expect(rotuloDaAcao({ ...base, link: '/pedidos/p1' })).toBe('Ver pedido');
    expect(rotuloDaAcao({ ...base, link: '/doacoes/d1' })).toBe('Ver doação');
    expect(rotuloDaAcao({ ...base, tipo: 'COMBINACAO', link: '/pedidos/s1' })).toBe('Ver sugestão');
    expect(rotuloDaAcao({ ...base, tipo: 'MENSAGEM', link: '/bate-papo/c1' })).toBe('Responder');
    expect(rotuloDaAcao({ ...base, link: null })).toBeNull();
  });
});
