package br.pucminas.doapp.dto;

/**
 * Início de uma conversa. Informe só um: a doação ou o pedido sobre o qual quer conversar, ou o pedido de reserva
 * (assim o doador também consegue começar a conversa com quem pediu o item).
 */
public record ConversaRequisicao(String doacaoId, String solicitacaoId, String reservaId) {
}
