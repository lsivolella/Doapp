package br.pucminas.doapp.service.fotos;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.regex.Pattern;

import org.springframework.web.multipart.MultipartFile;

import br.pucminas.doapp.config.DoacaoProperties;
import br.pucminas.doapp.exception.ArquivoMuitoGrandeException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;

/** Regras comuns a qualquer armazenamento de fotos: tamanho, formato pelo conteúdo e nomes seguros. */
final class ValidadorFotos {

    private static final Pattern ID_SEGURO = Pattern.compile("[A-Za-z0-9-]+");
    private static final Pattern ARQUIVO_SEGURO = Pattern.compile("[A-Za-z0-9-]+\\.[a-z]+");

    private ValidadorFotos() {
    }

    static FormatoImagem validar(MultipartFile arquivo, DoacaoProperties.Fotos regras) {
        if (arquivo.isEmpty()) {
            throw new DadosInvalidosException("arquivo", "Escolha uma foto para enviar.");
        }
        if (arquivo.getSize() > regras.tamanhoMaximo().toBytes()) {
            throw new ArquivoMuitoGrandeException("Esta foto passa de %d MB. Escolha uma foto menor."
                    .formatted(regras.tamanhoMaximo().toMegabytes()));
        }
        return FormatoImagem.detectar(lerInicio(arquivo))
                .filter(f -> regras.tiposPermitidos().contains(f.tipo()))
                .orElseThrow(() -> new DadosInvalidosException("arquivo", "Envie fotos em JPG, PNG ou WEBP."));
    }

    static String exigirId(String doacaoId) {
        if (doacaoId == null || !ID_SEGURO.matcher(doacaoId).matches()) {
            throw new RecursoNaoEncontradoException("Foto não encontrada.");
        }
        return doacaoId;
    }

    static String exigirArquivo(String arquivo) {
        if (arquivo == null || !ARQUIVO_SEGURO.matcher(arquivo).matches()) {
            throw new RecursoNaoEncontradoException("Foto não encontrada.");
        }
        return arquivo;
    }

    private static byte[] lerInicio(MultipartFile arquivo) {
        try (InputStream entrada = arquivo.getInputStream()) {
            return entrada.readNBytes(FormatoImagem.BYTES_ASSINATURA);
        } catch (IOException e) {
            throw new UncheckedIOException("Não foi possível ler a foto enviada", e);
        }
    }
}
