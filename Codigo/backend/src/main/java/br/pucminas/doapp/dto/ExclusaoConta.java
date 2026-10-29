package br.pucminas.doapp.dto;

import jakarta.validation.constraints.NotBlank;

public record ExclusaoConta(
        @NotBlank(message = "Digite EXCLUIR para confirmar.") String confirmacao) {
}
