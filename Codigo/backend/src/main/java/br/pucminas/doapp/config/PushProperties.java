package br.pucminas.doapp.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("doapp.push")
public record PushProperties(String chavePublica, String chavePrivada, String assunto) {

    public PushProperties {
        assunto = assunto == null || assunto.isBlank() ? "mailto:contato@doapp.com.br" : assunto;
    }

    public boolean ativo() {
        return chavePublica != null && !chavePublica.isBlank() && chavePrivada != null && !chavePrivada.isBlank();
    }
}
