import type { Doacao } from './doacao';
import type { Urgencia } from './solicitacao';

export type SituacaoCombinacao = 'SUGERIDA' | 'ACEITA' | 'RECUSADA';

export type Combinacao = {
  id: string;
  situacao: SituacaoCombinacao;
  dataGeracao: string;
  pedido: { id: string; titulo: string; urgencia: Urgencia };
  doacao: Doacao;
};
