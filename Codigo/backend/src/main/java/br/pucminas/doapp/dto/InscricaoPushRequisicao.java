package br.pucminas.doapp.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InscricaoPushRequisicao(
        @NotBlank(message = INVALIDA) @Size(max = 1000, message = INVALIDA) String endpoint,
        @NotNull(message = INVALIDA) @Valid Chaves keys) {

    static final String INVALIDA = "Não foi possível ativar as notificações neste aparelho.";

    public record Chaves(
            @NotBlank(message = INVALIDA) @Size(max = 200, message = INVALIDA) String p256dh,
            @NotBlank(message = INVALIDA) @Size(max = 100, message = INVALIDA) String auth) {
    }
}
