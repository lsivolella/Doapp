package br.pucminas.doapp.service.fotos;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.mongodb.core.SimpleMongoClientDatabaseFactory;
import org.springframework.data.mongodb.core.convert.DefaultDbRefResolver;
import org.springframework.data.mongodb.core.convert.MappingMongoConverter;
import org.springframework.data.mongodb.core.mapping.MongoMappingContext;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.util.unit.DataSize;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mongodb.MongoDBContainer;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;

import br.pucminas.doapp.config.DoacaoProperties;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Foto;

/** Grava e lê fotos num MongoDB de verdade. Precisa do Docker aberto; sem ele, o teste é pulado. */
@Testcontainers(disabledWithoutDocker = true)
class ArmazenamentoMongoTest {

    private static final String DOACAO = "6b0c9ff5b18c8cdabae05f24";

    @Container
    static MongoDBContainer mongo = new MongoDBContainer("mongo:8");

    private static MongoClient cliente;
    private static SimpleMongoClientDatabaseFactory banco;
    private ArmazenamentoMongo armazenamento;

    @BeforeAll
    static void conectar() {
        cliente = MongoClients.create(mongo.getConnectionString());
        banco = new SimpleMongoClientDatabaseFactory(cliente, "doapp-teste");
    }

    @AfterAll
    static void desconectar() {
        cliente.close();
    }

    @BeforeEach
    void criarArmazenamento() {
        banco.getMongoDatabase().drop();
        var conversor = new MappingMongoConverter(new DefaultDbRefResolver(banco), new MongoMappingContext());
        conversor.afterPropertiesSet();
        var fotos = new DoacaoProperties.Fotos(Path.of("nao-usado"), 1, 10, DataSize.ofBytes(1024),
                List.of("image/jpeg", "image/png", "image/webp"));
        armazenamento = new ArmazenamentoMongo(new DoacaoProperties(30, "0 0 3 * * *", 90, 300, 5, fotos), banco, conversor);
    }

    @Test
    void salvaNoBancoECarregaAMesmaFoto() throws Exception {
        byte[] conteudo = imagem(FormatoImagemTest.PNG, 100);

        Foto foto = armazenamento.salvar(DOACAO, arquivo("meu gato.png", "image/png", conteudo));

        assertThat(foto.tipo()).isEqualTo("image/png");
        assertThat(foto.arquivo()).isEqualTo(foto.id() + ".png");
        assertThat(armazenamento.carregar(DOACAO, foto.arquivo()).getContentAsByteArray()).isEqualTo(conteudo);
        assertThat(banco.getMongoDatabase().getCollection(ArmazenamentoMongo.BUCKET + ".files").countDocuments()).isEqualTo(1);
    }

    @Test
    void recusaArquivoQueNaoEhFotoSemGravarNada() {
        var falso = arquivo("foto.jpg", "image/jpeg", "<script>alert(1)</script>".getBytes());

        assertThatThrownBy(() -> armazenamento.salvar(DOACAO, falso)).isInstanceOf(DadosInvalidosException.class);
        assertThat(banco.getMongoDatabase().getCollection(ArmazenamentoMongo.BUCKET + ".files").countDocuments()).isZero();
    }

    @Test
    void fotoInexistenteOuNomeInseguroDa404() {
        assertThatThrownBy(() -> armazenamento.carregar(DOACAO, "nao-existe.jpg")).isInstanceOf(RecursoNaoEncontradoException.class);
        assertThatThrownBy(() -> armazenamento.carregar("..", "x.jpg")).isInstanceOf(RecursoNaoEncontradoException.class);
        assertThatThrownBy(() -> armazenamento.carregar(DOACAO, "../x.jpg")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void removeUmaFotoETodasAsFotosDaDoacao() {
        Foto primeira = armazenamento.salvar(DOACAO, arquivo("a.jpg", "image/jpeg", imagem(FormatoImagemTest.JPEG, 20)));
        Foto segunda = armazenamento.salvar(DOACAO, arquivo("b.jpg", "image/jpeg", imagem(FormatoImagemTest.JPEG, 20)));
        Foto deOutra = armazenamento.salvar("outra-doacao", arquivo("c.jpg", "image/jpeg", imagem(FormatoImagemTest.JPEG, 20)));

        armazenamento.remover(DOACAO, primeira.arquivo());

        assertThatThrownBy(() -> armazenamento.carregar(DOACAO, primeira.arquivo())).isInstanceOf(RecursoNaoEncontradoException.class);
        assertThat(armazenamento.carregar(DOACAO, segunda.arquivo()).exists()).isTrue();

        armazenamento.removerTodas(DOACAO);

        assertThatThrownBy(() -> armazenamento.carregar(DOACAO, segunda.arquivo())).isInstanceOf(RecursoNaoEncontradoException.class);
        assertThat(armazenamento.carregar("outra-doacao", deOutra.arquivo()).exists()).isTrue();
    }

    private static byte[] imagem(byte[] assinatura, int tamanho) {
        return Arrays.copyOf(assinatura, tamanho);
    }

    private static MockMultipartFile arquivo(String nome, String tipo, byte[] conteudo) {
        return new MockMultipartFile("arquivo", nome, tipo, conteudo);
    }
}
