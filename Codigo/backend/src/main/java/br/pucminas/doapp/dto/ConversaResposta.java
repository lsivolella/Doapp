package br.pucminas.doapp.dto;

import java.time.Instant;

/**
 * Conversa vista por um participante. Da outra pessoa só vai o nome público (primeiro nome ou nome da instituição),
 * nunca o id nem os contatos (RNF03).
 *
 * @param souAutor se quem vê é o dono do item (o doador da doação ou quem fez o pedido)
 * @param reserva o pedido de reserva da doação feito pelo interessado, se existir
 */
public record ConversaResposta(
        String id,
        Item item,
        String outraPessoa,
        boolean souAutor,
        Ultima ultimaMensagem,
        long naoLidas,
        ReservaResumo reserva,
        Instant dataInicio,
        Instant atualizadaEm) {

    public enum TipoItem {
        DOACAO,
        SOLICITACAO
    }

    /** O item da conversa, para o cabeçalho e a lista. {@code situacao} é a da doação ou a do pedido. */
    public record Item(TipoItem tipo, String id, String titulo, String fotoUrl, String situacao) {
    }

    public record Ultima(String conteudo, Instant enviadaEm, boolean minha) {
    }
}
