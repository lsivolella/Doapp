import { describe, expect, it } from 'vitest';

import { exemplosDaCategoria, sugerirCategoria } from './exemplos';

const CATEGORIAS = [
  'Bebê e gestante', 'Brinquedos', 'Cama, mesa e banho', 'Esportes e lazer', 'Móveis', 'Roupas',
].map((nome, indice) => ({ id: `c${indice}`, nome }));

const sugestao = (titulo: string) => sugerirCategoria(titulo, CATEGORIAS)?.nome;

describe('categorias', () => {
  it('sugere a categoria pelo nome do item, sem diferenciar acento e plural', () => {
    expect(sugestao('Bicicleta infantil aro 20')).toBe('Esportes e lazer');
    expect(sugestao('Cobertores para minha mãe')).toBe('Cama, mesa e banho');
    expect(sugestao('Berço de madeira')).toBe('Bebê e gestante');
    expect(sugestao('Casacos infantis')).toBe('Roupas');
  });

  it('a expressão mais longa ganha da mais curta', () => {
    expect(sugestao('Carrinho de bebê dobrável')).toBe('Bebê e gestante');
    expect(sugestao('Jogo de cama casal')).toBe('Cama, mesa e banho');
    expect(sugestao('Cama de casal')).toBe('Móveis');
  });

  it('não sugere quando não reconhece o item ou a categoria não existe na lista', () => {
    expect(sugestao('Coisa qualquer')).toBeUndefined();
    expect(sugestao('Geladeira duplex')).toBeUndefined();
  });

  it('tem exemplos para as categorias', () => {
    expect(exemplosDaCategoria('Cama, mesa e banho')).toContain('cobertores');
    expect(exemplosDaCategoria('Esportes e lazer')).toContain('bicicletas');
    expect(exemplosDaCategoria(undefined)).toBeUndefined();
  });
});
