import type { Doacao } from './doacao';
import type { Urgencia } from './solicitacao';

export type SituacaoCombinacao = 'SUGERIDA' | 'ACEITA' | 'RECUSADA';

/** Sugestão como a API devolve (CombinacaoResposta): a doação compatível e o pedido que ela atende. */
export type Combinacao = {
  id: string;
  situacao: SituacaoCombinacao;
  dataGeracao: string;
  pedido: { id: string; titulo: string; urgencia: Urgencia };
  doacao: Doacao;
};
