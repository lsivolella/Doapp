package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.ETipo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InstituicaoAtualizacao(
        @NotNull(message = "Selecione o tipo da instituição.") ETipo tipo,
        @NotBlank(message = "Informe o responsável.") String responsavel,
        String cnpj,
        @NotNull(message = "Informe o endereço.") @Valid EnderecoDados endereco) {
}
