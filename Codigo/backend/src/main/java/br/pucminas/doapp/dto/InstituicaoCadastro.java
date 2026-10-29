package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.ETipo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InstituicaoCadastro(
        @NotNull(message = "Selecione o tipo da instituição.") ETipo tipo,
        @NotBlank(message = "Informe o responsável.") String responsavel,
        String cnpj,
        @NotNull(message = "Informe o endereço.") @Valid EnderecoDados endereco,
        @NotBlank(message = "Informe a senha.") @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres.") String senha) {
}
