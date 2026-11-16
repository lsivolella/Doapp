package br.pucminas.doapp.service.push;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.security.KeyPair;

import org.junit.jupiter.api.Test;

class CriptografiaPushTest {

    @Test
    void cifraIgualAoExemploDaRfc8291() throws Exception {
        byte[] conteudo = "When I grow up, I want to be a watermelon".getBytes(StandardCharsets.UTF_8);
        byte[] chaveDoNavegador = ChavesEc.base64(
                "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4");
        byte[] segredo = ChavesEc.base64("BTBZMqHH6r4Tts7J_aSIgg");
        byte[] sal = ChavesEc.base64("DGv6ra1nlYgDCS1FRnbzlw");
        var servidor = new KeyPair(
                ChavesEc.publica(ChavesEc.base64(
                        "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8")),
                ChavesEc.privada(ChavesEc.base64("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw")));

        byte[] corpo = CriptografiaPush.cifrar(chaveDoNavegador, segredo, conteudo, servidor, sal);

        assertThat(ChavesEc.base64(corpo)).isEqualTo(
                "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8w"
                        + "EqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");
    }
}
