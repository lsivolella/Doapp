export type SituacaoReserva = 'PENDENTE' | 'CONFIRMADA' | 'ENTREGUE' | 'CANCELADA' | 'REVOGADA' | 'ENCERRADA';

export type ReservaResumo = { id: string; situacao: SituacaoReserva };

export type Reserva = {
  id: string;
  doacaoId: string;
  doacaoTitulo: string | null;
  situacao: SituacaoReserva;
  receptorNome: string | null;
  criadaEm: string;
  atualizadaEm: string;
  confirmadaEm: string | null;
  entregueEm: string | null;
  encerradaEm: string | null;
  conversaId: string | null;
  souDoador: boolean;
  souReceptor: boolean;
};

export function pedidoAtivo(situacao: SituacaoReserva) {
  return situacao === 'PENDENTE' || situacao === 'CONFIRMADA';
}

const ROTULOS: Record<SituacaoReserva, string> = {
  PENDENTE: 'Aguardando resposta',
  CONFIRMADA: 'Reserva confirmada',
  ENTREGUE: 'Entregue',
  CANCELADA: 'Cancelado',
  REVOGADA: 'Reserva desfeita',
  ENCERRADA: 'Item reservado para outra pessoa',
};

export function rotuloSituacaoReserva(situacao: SituacaoReserva) {
  return ROTULOS[situacao];
}
