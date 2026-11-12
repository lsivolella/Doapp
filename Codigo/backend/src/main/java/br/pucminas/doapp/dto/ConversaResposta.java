package br.pucminas.doapp.dto;

import java.time.Instant;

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

    public record Item(TipoItem tipo, String id, String titulo, String fotoUrl, String situacao) {
    }

    public record Ultima(String conteudo, Instant enviadaEm, boolean minha) {
    }
}
