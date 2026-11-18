export type SituacaoReserva = 'PENDENTE' | 'CONFIRMADA' | 'ENTREGUE' | 'CANCELADA' | 'REVOGADA' | 'ENCERRADA';

export type ConfirmacaoEntrega = 'RECEBIMENTO' | 'CODIGO';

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
  codigoEntrega?: string | null;
  confirmacaoEntrega?: ConfirmacaoEntrega | null;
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

export function formatarCodigoEntrega(codigo: string) {
  return codigo.length === 6 ? `${codigo.slice(0, 3)} ${codigo.slice(3)}` : codigo;
}

export function linkEntrega(reservaId: string, codigo: string, origem = window.location.origin) {
  return `${origem}/reservas/${encodeURIComponent(reservaId)}/entregar?codigo=${codigo}`;
}
