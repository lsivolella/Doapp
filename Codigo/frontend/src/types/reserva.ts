export type SituacaoReserva = 'PENDENTE' | 'CONFIRMADA' | 'ENTREGUE' | 'CANCELADA' | 'REVOGADA' | 'ENCERRADA';

/** O pedido do usuário logado dentro da doação (ReservaResumo). */
export type ReservaResumo = { id: string; situacao: SituacaoReserva };

/** Pedido de reserva como a API devolve (ReservaResposta). Nunca traz o id nem o contato do receptor. */
export type Reserva = {
  id: string;
  doacaoId: string;
  doacaoTitulo: string | null;
  situacao: SituacaoReserva;
  /** Só vem para o doador: o primeiro nome do receptor (ou o nome da instituição). */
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

/** Pendente ou confirmado: o receptor ainda está no jogo. */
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
