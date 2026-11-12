package br.pucminas.doapp.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.Positive;

@Validated
@ConfigurationProperties("doapp.solicitacoes")
public record SolicitacaoProperties(
        @Positive int tituloMaximo,
        @Positive int descricaoMaximo,
        @Positive int fotosMaximo) {
}
