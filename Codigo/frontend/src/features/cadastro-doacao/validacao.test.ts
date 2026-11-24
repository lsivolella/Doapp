import { describe, expect, it } from 'vitest';

import { formularioVazio } from './formulario';
import { formularioCompleto, foto, HOJE } from './testes/dados';
import { camposPendentes, hojeLocal, primeiraEtapaComErro, validarEtapa } from './validacao';

const comum = { ehAlimento: false, hoje: HOJE };
const alimento = { ehAlimento: true, hoje: HOJE };

describe('validarEtapa', () => {
  it('aceita um formulário completo em todas as etapas', () => {
    for (const etapa of [1, 2, 3]) {
      expect(validarEtapa(etapa, formularioCompleto(), comum)).toEqual({});
    }
  });

  it('etapa 1 deixa avançar sem foto, que só é exigida na publicação', () => {
    expect(validarEtapa(1, formularioVazio, comum)).toEqual({});
    expect(validarEtapa(1, formularioVazio, { ...comum, publicando: true }))
      .toEqual({ fotos: 'Adicione pelo menos uma foto do item para publicar.' });
  });

  it('etapa 1 limita a 10 fotos', () => {
    const fotos = Array.from({ length: 11 }, (_, i) => foto(`f${i}`));

    expect(validarEtapa(1, formularioCompleto({ fotos }), comum)).toEqual({ fotos: 'Use no máximo 10 fotos.' });
  });

  it('etapa 2 exige nome com 3 letras e descrição de até 300 caracteres', () => {
    const erros = validarEtapa(2, formularioCompleto({ titulo: ' ab ', descricao: 'x'.repeat(301) }), comum);

    expect(erros).toEqual({
      titulo: 'Dê um nome ao item com pelo menos 3 letras.',
      descricao: 'A descrição pode ter até 300 caracteres.',
    });
    expect(validarEtapa(2, formularioCompleto({ descricao: ' ' }), comum)).toEqual({ descricao: 'Conte um pouco sobre o item.' });
  });

  it('etapa 2 exige categoria', () => {
    expect(validarEtapa(2, formularioCompleto({ categoriaId: null }), comum)).toEqual({ categoriaId: 'Escolha uma categoria.' });
  });

  it('alimento perecível precisa de validade de hoje em diante', () => {
    expect(validarEtapa(2, formularioCompleto(), alimento).validade).toBe('Informe a validade ou marque como não perecível.');
    expect(validarEtapa(2, formularioCompleto({ validade: '2026-10-26' }), alimento).validade)
      .toBe('A validade precisa ser hoje ou uma data futura.');
    expect(validarEtapa(2, formularioCompleto({ validade: HOJE }), alimento)).toEqual({});
    expect(validarEtapa(2, formularioCompleto({ naoPerecivel: true }), alimento)).toEqual({});
  });

  it('fora de alimentos a validade não é exigida', () => {
    expect(validarEtapa(2, formularioCompleto(), comum)).toEqual({});
  });

  it('etapa 2 também exige a condição', () => {
    expect(validarEtapa(2, formularioCompleto({ condicao: null }), comum))
      .toEqual({ condicao: 'Conte em que estado o item está.' });
  });

  it('etapa 3 exige bairro, cidade e ao menos uma forma de entrega', () => {
    expect(validarEtapa(3, formularioCompleto({ bairro: ' ', cidade: 'B', formasEntrega: [] }), comum)).toEqual({
      bairro: 'Informe o bairro.',
      cidade: 'Informe a cidade.',
      formasEntrega: 'Escolha pelo menos uma forma de entrega.',
    });
  });
});

describe('camposPendentes', () => {
  it('lista, na ordem da tela, só os campos com erro da etapa pedida', () => {
    const erros = { titulo: 'x', fotos: 'y', bairro: 'z', formasEntrega: 'w', condicao: 'v' };

    expect(camposPendentes(erros, 1)).toEqual(['Fotos']);
    expect(camposPendentes(erros, 2)).toEqual(['Nome do item', 'Condição']);
    expect(camposPendentes(erros, 3)).toEqual(['Bairro', 'Tipo de entrega']);
    expect(camposPendentes({}, 1)).toEqual([]);
  });
});

describe('primeiraEtapaComErro', () => {
  it('aponta a primeira etapa incompleta', () => {
    expect(primeiraEtapaComErro(formularioCompleto({ condicao: null, bairro: '' }), comum)?.etapa).toBe(2);
    expect(primeiraEtapaComErro(formularioCompleto(), comum)).toBeNull();
  });

  it('volta para as fotos quando falta foto na publicação', () => {
    expect(primeiraEtapaComErro(formularioCompleto({ fotos: [] }), comum)).toEqual({
      etapa: 1,
      erros: { fotos: 'Adicione pelo menos uma foto do item para publicar.' },
    });
  });
});

describe('hojeLocal', () => {
  it('usa o fuso do navegador', () => {
    expect(hojeLocal(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});
