package br.pucminas.doapp.service.push;

import java.math.BigInteger;
import java.security.AlgorithmParameters;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.ECParameterSpec;
import java.security.spec.ECPoint;
import java.security.spec.ECPrivateKeySpec;
import java.security.spec.ECPublicKeySpec;
import java.util.Arrays;
import java.util.Base64;

final class ChavesEc {

    private static final ECParameterSpec P256 = parametros();

    private ChavesEc() {
    }

    static byte[] base64(String texto) {
        return Base64.getUrlDecoder().decode(texto.strip().replace('+', '-').replace('/', '_').replace("=", ""));
    }

    static String base64(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static ECPublicKey publica(byte[] descompactada) throws GeneralSecurityException {
        if (descompactada.length != 65 || descompactada[0] != 0x04) {
            throw new GeneralSecurityException("Chave pública P-256 inválida.");
        }
        var x = new BigInteger(1, Arrays.copyOfRange(descompactada, 1, 33));
        var y = new BigInteger(1, Arrays.copyOfRange(descompactada, 33, 65));
        return (ECPublicKey) KeyFactory.getInstance("EC").generatePublic(new ECPublicKeySpec(new ECPoint(x, y), P256));
    }

    static ECPrivateKey privada(byte[] d) throws GeneralSecurityException {
        return (ECPrivateKey) KeyFactory.getInstance("EC")
                .generatePrivate(new ECPrivateKeySpec(new BigInteger(1, d), P256));
    }

    static byte[] descompactada(ECPublicKey chave) {
        byte[] saida = new byte[65];
        saida[0] = 0x04;
        copiar32(chave.getW().getAffineX(), saida, 1);
        copiar32(chave.getW().getAffineY(), saida, 33);
        return saida;
    }

    private static void copiar32(BigInteger numero, byte[] destino, int inicio) {
        byte[] bytes = numero.toByteArray();
        int tamanho = Math.min(bytes.length, 32);
        System.arraycopy(bytes, bytes.length - tamanho, destino, inicio + 32 - tamanho, tamanho);
    }

    private static ECParameterSpec parametros() {
        try {
            AlgorithmParameters parametros = AlgorithmParameters.getInstance("EC");
            parametros.init(new ECGenParameterSpec("secp256r1"));
            return parametros.getParameterSpec(ECParameterSpec.class);
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("A JVM não tem a curva P-256.", ex);
        }
    }
}
