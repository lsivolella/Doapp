package br.pucminas.doapp.service.push;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.SecureRandom;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.util.Arrays;

import javax.crypto.Cipher;
import javax.crypto.KeyAgreement;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

final class CriptografiaPush {

    private static final int TAMANHO_REGISTRO = 4096;
    private static final SecureRandom ALEATORIO = new SecureRandom();

    private CriptografiaPush() {
    }

    static byte[] cifrar(byte[] chaveDoNavegador, byte[] segredoDeAutenticacao, byte[] conteudo)
            throws GeneralSecurityException {
        var gerador = KeyPairGenerator.getInstance("EC");
        gerador.initialize(new ECGenParameterSpec("secp256r1"));
        byte[] sal = new byte[16];
        ALEATORIO.nextBytes(sal);
        return cifrar(chaveDoNavegador, segredoDeAutenticacao, conteudo, gerador.generateKeyPair(), sal);
    }

    static byte[] cifrar(byte[] chaveDoNavegador, byte[] segredoDeAutenticacao, byte[] conteudo, KeyPair servidor,
            byte[] sal) throws GeneralSecurityException {
        byte[] publicaServidor = ChavesEc.descompactada((ECPublicKey) servidor.getPublic());

        var acordo = KeyAgreement.getInstance("ECDH");
        acordo.init(servidor.getPrivate());
        acordo.doPhase(ChavesEc.publica(chaveDoNavegador), true);
        byte[] segredoEcdh = acordo.generateSecret();

        byte[] prkChave = hmac(segredoDeAutenticacao, segredoEcdh);
        byte[] infoChave = juntar("WebPush: info".getBytes(StandardCharsets.US_ASCII), new byte[] { 0 },
                chaveDoNavegador, publicaServidor);
        byte[] ikm = expandir(prkChave, infoChave, 32);

        byte[] prk = hmac(sal, ikm);
        byte[] cek = expandir(prk, rotulo("Content-Encoding: aes128gcm"), 16);
        byte[] nonce = expandir(prk, rotulo("Content-Encoding: nonce"), 12);

        var cifra = Cipher.getInstance("AES/GCM/NoPadding");
        cifra.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(cek, "AES"), new GCMParameterSpec(128, nonce));
        byte[] cifrado = cifra.doFinal(juntar(conteudo, new byte[] { 2 }));

        byte[] cabecalho = ByteBuffer.allocate(16 + 4 + 1 + publicaServidor.length)
                .put(sal)
                .putInt(TAMANHO_REGISTRO)
                .put((byte) publicaServidor.length)
                .put(publicaServidor)
                .array();
        return juntar(cabecalho, cifrado);
    }

    private static byte[] rotulo(String texto) {
        return juntar(texto.getBytes(StandardCharsets.US_ASCII), new byte[] { 0 });
    }

    private static byte[] expandir(byte[] prk, byte[] info, int tamanho) throws GeneralSecurityException {
        return Arrays.copyOf(hmac(prk, juntar(info, new byte[] { 1 })), tamanho);
    }

    private static byte[] hmac(byte[] chave, byte[] dados) throws GeneralSecurityException {
        var mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(chave, "HmacSHA256"));
        return mac.doFinal(dados);
    }

    private static byte[] juntar(byte[]... partes) {
        var saida = new ByteArrayOutputStream();
        for (byte[] parte : partes) {
            saida.writeBytes(parte);
        }
        return saida.toByteArray();
    }
}
