package br.pucminas.doapp.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("doapp.brasilapi")
public record BrasilApiProperties(String url, Duration tempoLimite) {

    public BrasilApiProperties {
        url = url == null || url.isBlank() ? "https://brasilapi.com.br/api" : url;
        tempoLimite = tempoLimite == null ? Duration.ofSeconds(5) : tempoLimite;
    }
}
