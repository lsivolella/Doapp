package br.pucminas.doapp.model;

/**
 * Situação de uma doação. Depois de publicada, segue disponível → reservada → entregue. A reserva pode ser
 * desfeita, e a doação volta a ficar disponível. Se ninguém a reservar, ela expira quando o prazo termina.
 */
public enum SituacaoDoacao {
    RASCUNHO,
    DISPONIVEL,
    RESERVADA,
    ENTREGUE,
    CANCELADA,
    EXPIRADA
}
