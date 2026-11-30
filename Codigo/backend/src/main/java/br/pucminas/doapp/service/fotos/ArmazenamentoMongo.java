package br.pucminas.doapp.service.fotos;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.UUID;

import org.bson.Document;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.data.mongodb.core.convert.MongoConverter;
import org.springframework.data.mongodb.gridfs.GridFsTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.mongodb.client.gridfs.model.GridFSFile;

import br.pucminas.doapp.config.DoacaoProperties;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Foto;

/**
 * Guarda as fotos no próprio MongoDB, com o GridFS (bucket {@value #BUCKET}). É o padrão: as fotos ficam junto
 * dos dados e não somem quando a API reinicia num servidor sem disco permanente, como o plano gratuito da Render.
 * Cada arquivo se chama {@code <doacaoId>/<arquivo>} e guarda o {@code doacaoId} nos metadados.
 */
@Service
@ConditionalOnProperty(name = "doapp.doacoes.fotos.armazenamento", havingValue = "mongo", matchIfMissing = true)
public class ArmazenamentoMongo implements ArmazenamentoFotos {

    static final String BUCKET = "fotos";

    private final DoacaoProperties.Fotos regras;
    private final GridFsTemplate gridFs;

    public ArmazenamentoMongo(DoacaoProperties doacoes, MongoDatabaseFactory banco, MongoConverter conversor) {
        this.regras = doacoes.fotos();
        this.gridFs = new GridFsTemplate(banco, conversor, BUCKET);
    }

    @Override
    public Foto salvar(String doacaoId, MultipartFile arquivo) {
        ValidadorFotos.exigirId(doacaoId);
        FormatoImagem formato = ValidadorFotos.validar(arquivo, regras);

        String id = UUID.randomUUID().toString();
        String nome = id + "." + formato.extensao();
        try (InputStream entrada = arquivo.getInputStream()) {
            gridFs.store(entrada, chave(doacaoId, nome), formato.tipo(), new Document("doacaoId", doacaoId));
        } catch (IOException e) {
            throw new UncheckedIOException("Não foi possível gravar a foto " + nome, e);
        }
        return new Foto(id, nome, formato.tipo(), arquivo.getSize());
    }

    @Override
    public Resource carregar(String doacaoId, String arquivo) {
        GridFSFile foto = gridFs.findOne(query(where("filename").is(chave(doacaoId, arquivo))));
        if (foto == null) {
            throw new RecursoNaoEncontradoException("Foto não encontrada.");
        }
        return gridFs.getResource(foto);
    }

    @Override
    public void remover(String doacaoId, String arquivo) {
        gridFs.delete(query(where("filename").is(chave(doacaoId, arquivo))));
    }

    @Override
    public void removerTodas(String doacaoId) {
        gridFs.delete(query(where("metadata.doacaoId").is(ValidadorFotos.exigirId(doacaoId))));
    }

    private static String chave(String doacaoId, String arquivo) {
        return ValidadorFotos.exigirId(doacaoId) + "/" + ValidadorFotos.exigirArquivo(arquivo);
    }
}
