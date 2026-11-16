package br.pucminas.doapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record EntregaComCodigoRequisicao(
        @NotBlank(message = CODIGO_INVALIDO)
        @Pattern(regexp = "\\d{6}", message = CODIGO_INVALIDO)
        String codigo) {

    static final String CODIGO_INVALIDO = "Digite os 6 números do código de entrega.";

    public EntregaComCodigoRequisicao {
        codigo = codigo == null ? null : codigo.replaceAll("\\D", "");
    }
}
