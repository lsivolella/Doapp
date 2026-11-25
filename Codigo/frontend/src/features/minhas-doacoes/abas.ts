import type { TomSelo } from '@/components/Selo';
import type { Doacao, SituacaoDoacao } from '@/types/doacao';

export type AbaMinhasDoacoes = 'no-ar' | 'andamento' | 'concluidas' | 'rascunhos';

export const ABAS: { id: AbaMinhasDoacoes; rotulo: string; vazio: string }[] = [
  { id: 'no-ar', rotulo: 'No ar', vazio: 'Nenhuma doação disponível no momento.' },
  { id: 'andamento', rotulo: 'Em andamento', vazio: 'Quando você escolher quem recebe, a doação aparece aqui.' },
  { id: 'concluidas', rotulo: 'Concluídas', vazio: 'Doações entregues, canceladas ou com o prazo encerrado aparecem aqui.' },
  { id: 'rascunhos', rotulo: 'Rascunhos', vazio: 'Você não tem nenhum rascunho.' },
];

const ABA_DA_SITUACAO: Record<SituacaoDoacao, AbaMinhasDoacoes> = {
  DISPONIVEL: 'no-ar',
  RESERVADA: 'andamento',
  ENTREGUE: 'concluidas',
  CANCELADA: 'concluidas',
  EXPIRADA: 'concluidas',
  RASCUNHO: 'rascunhos',
};

export function abaDaDoacao(doacao: Doacao) {
  return ABA_DA_SITUACAO[doacao.situacao];
}

export function abaDoParametro(valor: string | null): AbaMinhasDoacoes {
  return ABAS.find(({ id }) => id === valor)?.id ?? 'no-ar';
}

export const SELO_DA_SITUACAO: Record<SituacaoDoacao, { rotulo: string; tom: TomSelo }> = {
  DISPONIVEL: { rotulo: 'Disponível', tom: 'disponivel' },
  RESERVADA: { rotulo: 'Reservada', tom: 'reservada' },
  ENTREGUE: { rotulo: 'Entregue', tom: 'entregue' },
  CANCELADA: { rotulo: 'Cancelada', tom: 'neutro' },
  EXPIRADA: { rotulo: 'Prazo encerrado', tom: 'neutro' },
  RASCUNHO: { rotulo: 'Rascunho', tom: 'neutro' },
};
