import { doacao, ROUPAS } from '@/features/cadastro-doacao/testes/dados';
import type { Combinacao } from '@/types/combinacao';

/** Sugestão como a API devolve; `campos` sobrescreve o que for preciso. */
export function sugestao(campos: Partial<Combinacao> = {}): Combinacao {
  return {
    id: 'c1',
    situacao: 'SUGERIDA',
    dataGeracao: '2026-11-08T15:00:00Z',
    pedido: { id: 's1', titulo: 'Roupas de frio para crianças', urgencia: 'ALTA' },
    doacao: doacao({
      id: 'd1',
      titulo: 'Cachecol vermelho',
      descricao: 'Cachecol de lã, pouco usado.',
      categoria: ROUPAS,
      situacao: 'DISPONIVEL',
      localizacao: { bairro: 'Centro', cidade: 'Belo Horizonte' },
    }),
    ...campos,
  };
}
