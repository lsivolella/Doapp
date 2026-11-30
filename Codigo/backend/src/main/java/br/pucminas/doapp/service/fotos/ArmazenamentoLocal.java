package br.pucminas.doapp.service.fotos;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.UUID;
import java.util.stream.Stream;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import br.pucminas.doapp.config.DoacaoProperties;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Foto;

/** Guarda as fotos numa pasta do disco. Use com {@code doapp.doacoes.fotos.armazenamento=local}. */
@Service
@ConditionalOnProperty(name = "doapp.doacoes.fotos.armazenamento", havingValue = "local")
public class ArmazenamentoLocal implements ArmazenamentoFotos {

    private final DoacaoProperties.Fotos regras;
    private final Path raiz;

    public ArmazenamentoLocal(DoacaoProperties doacoes) {
        this.regras = doacoes.fotos();
        this.raiz = regras.diretorio().toAbsolutePath().normalize();
    }

    @Override
    public Foto salvar(String doacaoId, MultipartFile arquivo) {
        FormatoImagem formato = ValidadorFotos.validar(arquivo, regras);

        String id = UUID.randomUUID().toString();
        String nome = id + "." + formato.extensao();
        Path destino = caminho(doacaoId, nome);
        try (InputStream entrada = arquivo.getInputStream()) {
            Files.createDirectories(destino.getParent());
            Files.copy(entrada, destino);
        } catch (IOException e) {
            throw new UncheckedIOException("Não foi possível gravar a foto " + destino, e);
        }
        return new Foto(id, nome, formato.tipo(), arquivo.getSize());
    }

    @Override
    public Resource carregar(String doacaoId, String arquivo) {
        Path caminho = caminho(doacaoId, arquivo);
        if (!Files.isRegularFile(caminho)) {
            throw new RecursoNaoEncontradoException("Foto não encontrada.");
        }
        return new FileSystemResource(caminho);
    }

    @Override
    public void remover(String doacaoId, String arquivo) {
        try {
            Files.deleteIfExists(caminho(doacaoId, arquivo));
        } catch (IOException e) {
            throw new UncheckedIOException("Não foi possível apagar a foto " + arquivo, e);
        }
    }

    @Override
    public void removerTodas(String doacaoId) {
        Path pasta = pasta(doacaoId);
        if (!Files.isDirectory(pasta)) {
            return;
        }
        try (Stream<Path> caminhos = Files.walk(pasta)) {
            for (Path caminho : caminhos.sorted(Comparator.reverseOrder()).toList()) {
                Files.delete(caminho);
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Não foi possível apagar as fotos da doação " + doacaoId, e);
        }
    }

    private Path pasta(String doacaoId) {
        return dentroDaRaiz(raiz.resolve(ValidadorFotos.exigirId(doacaoId)));
    }

    private Path caminho(String doacaoId, String arquivo) {
        return dentroDaRaiz(pasta(doacaoId).resolve(ValidadorFotos.exigirArquivo(arquivo)));
    }

    private Path dentroDaRaiz(Path caminho) {
        Path normalizado = caminho.normalize();
        if (!normalizado.startsWith(raiz)) {
            throw new RecursoNaoEncontradoException("Foto não encontrada.");
        }
        return normalizado;
    }
}
