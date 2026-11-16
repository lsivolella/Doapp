package br.pucminas.doapp.service.push;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import org.junit.jupiter.api.Test;

class VapidTest {

    @Test
    void assinaUmJwtEs256ParaOServicoDePush() throws Exception {
        var gerador = KeyPairGenerator.getInstance("EC");
        gerador.initialize(new ECGenParameterSpec("secp256r1"));
        var par = gerador.generateKeyPair();
        String publica = ChavesEc.base64(ChavesEc.descompactada((ECPublicKey) par.getPublic()));
        byte[] d = ((ECPrivateKey) par.getPrivate()).getS().toByteArray();
        byte[] d32 = new byte[32];
        System.arraycopy(d, Math.max(0, d.length - 32), d32, Math.max(0, 32 - d.length), Math.min(32, d.length));
        var vapid = new Vapid(publica, ChavesEc.base64(d32), "mailto:contato@doapp.com.br",
                Clock.fixed(Instant.parse("2026-11-16T12:00:00Z"), ZoneOffset.UTC));

        String autorizacao = vapid.autorizacao(URI.create("https://fcm.googleapis.com/fcm/send/abc"));

        assertThat(autorizacao).startsWith("vapid t=").endsWith(", k=" + publica);
        String token = autorizacao.substring("vapid t=".length(), autorizacao.indexOf(", k="));
        String[] partes = token.split("\\.");
        String corpo = new String(ChavesEc.base64(partes[1]), StandardCharsets.UTF_8);
        assertThat(corpo).isEqualTo("{\"aud\":\"https://fcm.googleapis.com\",\"exp\":1794873600,\"sub\":\"mailto:contato@doapp.com.br\"}");

        var verificacao = Signature.getInstance("SHA256withECDSAinP1363Format");
        verificacao.initVerify(par.getPublic());
        verificacao.update((partes[0] + "." + partes[1]).getBytes(StandardCharsets.US_ASCII));
        assertThat(verificacao.verify(ChavesEc.base64(partes[2]))).isTrue();
    }
}
