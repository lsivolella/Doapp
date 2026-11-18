package br.pucminas.doapp.service;

import java.security.SecureRandom;

import org.springframework.stereotype.Component;

@Component
public class CodigoEntrega {

    private final SecureRandom aleatorio = new SecureRandom();

    public String gerar() {
        return "%06d".formatted(aleatorio.nextInt(1_000_000));
    }
}
