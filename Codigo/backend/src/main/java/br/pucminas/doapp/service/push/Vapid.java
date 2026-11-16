package br.pucminas.doapp.service.push;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.time.Clock;
import java.time.Duration;

final class Vapid {

    private static final Duration VALIDADE = Duration.ofHours(12);

    private final String chavePublica;
    private final ECPrivateKey chavePrivada;
    private final String assunto;
    private final Clock relogio;

    Vapid(String chavePublica, String chavePrivada, String assunto, Clock relogio) throws GeneralSecurityException {
        this.chavePublica = ChavesEc.base64(ChavesEc.base64(chavePublica));
        this.chavePrivada = ChavesEc.privada(ChavesEc.base64(chavePrivada));
        this.assunto = assunto;
        this.relogio = relogio;
    }

    String autorizacao(URI destino) throws GeneralSecurityException {
        String publico = destino.getScheme() + "://" + destino.getAuthority();
        long expira = relogio.instant().plus(VALIDADE).getEpochSecond();
        String cabecalho = ChavesEc.base64("{\"typ\":\"JWT\",\"alg\":\"ES256\"}".getBytes(StandardCharsets.UTF_8));
        String corpo = ChavesEc.base64("{\"aud\":\"%s\",\"exp\":%d,\"sub\":\"%s\"}"
                .formatted(publico, expira, assunto).getBytes(StandardCharsets.UTF_8));
        String assinado = cabecalho + "." + corpo;

        var assinatura = Signature.getInstance("SHA256withECDSAinP1363Format");
        assinatura.initSign(chavePrivada);
        assinatura.update(assinado.getBytes(StandardCharsets.US_ASCII));
        String token = assinado + "." + ChavesEc.base64(assinatura.sign());
        return "vapid t=" + token + ", k=" + chavePublica;
    }
}
