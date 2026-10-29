package br.pucminas.doapp.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LoginDados(
        @NotNull(message = "Informe o código da instituição.") Long codigo,
        @jakarta.validation.constraints.NotBlank(message = "Informe a senha.") String senha) {
}
