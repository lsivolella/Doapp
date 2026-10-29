package br.pucminas.doapp.dto;

import jakarta.validation.constraints.NotBlank;

public record EnderecoDados(
        @NotBlank(message = "Informe o logradouro.") String logradouro,
        @NotBlank(message = "Informe o número.") String numero,
        String complemento,
        @NotBlank(message = "Informe o bairro.") String bairro,
        @NotBlank(message = "Informe a cidade.") String cidade,
        @NotBlank(message = "Informe o estado.") String estado,
        @NotBlank(message = "Informe o CEP.") String cep) {
}
