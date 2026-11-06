package br.pucminas.doapp.model;

/**
 * Situação de um pedido de reserva. Nasce pendente; o doador a confirma e o receptor, ao receber o item, a entrega.
 * Termina cancelada (o receptor desistiu), revogada (o doador desfez a confirmação) ou encerrada (o doador
 * escolheu outro pedido ou a doação expirou).
 */
public enum SituacaoReserva {
    PENDENTE,
    CONFIRMADA,
    ENTREGUE,
    CANCELADA,
    REVOGADA,
    ENCERRADA
}
