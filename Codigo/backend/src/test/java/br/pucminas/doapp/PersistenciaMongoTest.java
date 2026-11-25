package br.pucminas.doapp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.regex.Pattern;

import org.bson.Document;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mongodb.MongoDBContainer;

import br.pucminas.doapp.model.Categoria;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.Urgencia;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.service.LimiteTentativas;
import br.pucminas.doapp.service.email.EnvioEmail;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class PersistenciaMongoTest {

    @Container
    @ServiceConnection
    static MongoDBContainer mongo = new MongoDBContainer("mongo:8");

    @TempDir
    static Path fotos;

    @DynamicPropertySource
    static void propriedades(DynamicPropertyRegistry registro) {
        registro.add("doapp.doacoes.fotos.diretorio", fotos::toString);
    }

    @MockitoBean
    private LimiteTentativas limite;

    @MockitoBean
    private EnvioEmail email;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private MongoTemplate banco;

    @Autowired
    private DoacaoRepository doacoes;

    @Autowired
    private ObjectMapper json;

    @BeforeEach
    void limpar() {
        for (String colecao : List.of("usuarios", "tokens_revogados", "redefinicoes_senha", "doacoes", "solicitacoes", "reservas",
                "combinacoes", "conversas", "mensagens", "notificacoes")) {
            banco.getCollection(colecao).deleteMany(new Document());
        }
    }

    private JsonNode cadastrar(String emailConta) throws Exception {
        String corpo = """
                {"tipo": "INSTITUICAO", "nome": "  Bazar da Paróquia ", "email": "%s",
                 "telefone": "(31) 3333-4444", "bairro": "Savassi", "cidade": "Belo Horizonte", "uf": "mg",
                 "senha": "segredo123"}
                """.formatted(emailConta);
        String resposta = mvc.perform(post("/api/auth/cadastro").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(resposta);
    }

    private String entrar(String emailConta, String senha) throws Exception {
        String corpo = """
                {"email": "%s", "senha": "%s"}""".formatted(emailConta, senha);
        String resposta = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(resposta).get("token").asString();
    }

    private Document usuario(String emailConta) {
        return banco.getCollection("usuarios").find(new Document("email", emailConta)).first();
    }

    private boolean temIndice(String colecao, String campo, String opcao) {
        for (Document indice : banco.getCollection(colecao).listIndexes()) {
            Document chave = indice.get("key", Document.class);
            if (chave.containsKey(campo) && (opcao == null || indice.containsKey(opcao))) {
                return true;
            }
        }
        return false;
    }

    private static String sha256(String texto) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(texto.getBytes(StandardCharsets.UTF_8)));
    }

    @Test
    void cadastroGravaAContaNormalizadaESoOHashDaSenha() throws Exception {
        JsonNode sessao = cadastrar("Bazar@Email.COM");

        Document conta = usuario("bazar@email.com");
        assertThat(conta).isNotNull();
        assertThat(conta.getObjectId("_id").toHexString()).isEqualTo(sessao.at("/usuario/id").asString());
        assertThat(conta.getString("tipo")).isEqualTo("INSTITUICAO");
        assertThat(conta.getString("nome")).isEqualTo("Bazar da Paróquia");
        assertThat(conta.getString("telefone")).isEqualTo("3133334444");
        assertThat(conta.get("localizacao", Document.class))
                .containsEntry("bairro", "Savassi")
                .containsEntry("cidade", "Belo Horizonte")
                .containsEntry("uf", "MG");
        assertThat(conta.getDate("criadoEm")).isNotNull();
        assertThat(conta.getString("senhaHash")).startsWith("$2").doesNotContain("segredo123");
        assertThat(conta.toJson()).doesNotContain("segredo123");
        assertThat(sessao.toString()).doesNotContain("senhaHash").doesNotContain("$2");
    }

    @Test
    void emailTemIndiceUnicoEOSegundoCadastroNaoGravaNada() throws Exception {
        cadastrar("maria@email.com");

        mvc.perform(post("/api/auth/cadastro").contentType(MediaType.APPLICATION_JSON).content("""
                {"tipo": "PESSOA_FISICA", "nome": "Outra Maria", "email": "MARIA@email.com",
                 "telefone": "31999998888", "bairro": "Centro", "cidade": "Contagem", "uf": "MG", "senha": "outrasenha1"}
                """)).andExpect(status().isConflict());

        assertThat(temIndice("usuarios", "email", "unique")).isTrue();
        assertThat(banco.getCollection("usuarios").countDocuments()).isEqualTo(1);
        assertThat(usuario("maria@email.com").getString("nome")).isEqualTo("Bazar da Paróquia");
    }

    @Test
    void cadastroInvalidoNaoGravaNada() throws Exception {
        mvc.perform(post("/api/auth/cadastro").contentType(MediaType.APPLICATION_JSON).content("""
                {"tipo": "PESSOA_FISICA", "nome": "Maria", "email": "maria@email.com",
                 "telefone": "31999998888", "bairro": "Savassi", "cidade": "Belo Horizonte", "uf": "XX", "senha": "segredo123"}
                """)).andExpect(status().isBadRequest());

        assertThat(banco.getCollection("usuarios").countDocuments()).isZero();
    }

    @Test
    void logoutGravaOTokenRevogadoComPrazoParaOMongoApagar() throws Exception {
        cadastrar("maria@email.com");
        String token = entrar("maria@email.com", "segredo123");

        mvc.perform(post("/api/auth/logout").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        Document revogado = banco.getCollection("tokens_revogados").find().first();
        assertThat(revogado).isNotNull();
        assertThat(revogado.getString("_id")).isNotBlank();
        assertThat(revogado.getDate("expiraEm").toInstant()).isAfter(Instant.now());
        assertThat(temIndice("tokens_revogados", "expiraEm", "expireAfterSeconds")).isTrue();
        mvc.perform(get("/api/auth/eu").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void recuperacaoGuardaSoOHashDoLinkETrocaASenhaUmaVezSo() throws Exception {
        cadastrar("maria@email.com");
        String tokenAntigo = entrar("maria@email.com", "segredo123");
        String hashAntigo = usuario("maria@email.com").getString("senhaHash");

        mvc.perform(post("/api/auth/esqueci-senha").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"maria@email.com\"}")).andExpect(status().isNoContent());

        ArgumentCaptor<String> texto = ArgumentCaptor.forClass(String.class);
        verify(email).enviar(eq("maria@email.com"), anyString(), texto.capture(), anyString());
        var link = Pattern.compile("token=([A-Za-z0-9_-]+)").matcher(texto.getValue());
        assertThat(link.find()).isTrue();
        String tokenDoLink = link.group(1);

        Document pedido = banco.getCollection("redefinicoes_senha").find().first();
        assertThat(pedido).isNotNull();
        assertThat(pedido.getString("usuarioId")).isEqualTo(usuario("maria@email.com").getObjectId("_id").toHexString());
        assertThat(pedido.getString("tokenHash")).isEqualTo(sha256(tokenDoLink)).isNotEqualTo(tokenDoLink);
        assertThat(pedido.toJson()).doesNotContain(tokenDoLink);
        assertThat(temIndice("redefinicoes_senha", "expiraEm", "expireAfterSeconds")).isTrue();
        assertThat(temIndice("redefinicoes_senha", "tokenHash", "unique")).isTrue();

        String corpo = "{\"token\": \"%s\", \"senha\": \"senhaNova99\"}".formatted(tokenDoLink);
        mvc.perform(post("/api/auth/redefinir-senha").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isNoContent());

        Document conta = usuario("maria@email.com");
        assertThat(conta.getString("senhaHash")).isNotEqualTo(hashAntigo).startsWith("$2");
        assertThat(conta.getInteger("versaoSessao")).isEqualTo(1);
        assertThat(conta.getDate("senhaAlteradaEm")).isNotNull();
        assertThat(banco.getCollection("redefinicoes_senha").countDocuments()).isZero();
        mvc.perform(post("/api/auth/redefinir-senha").contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/auth/eu").header("Authorization", "Bearer " + tokenAntigo))
                .andExpect(status().isUnauthorized());
        entrar("maria@email.com", "senhaNova99");
    }

    @Test
    void rascunhoDeDoacaoFicaGravadoNoNomeDeQuemCriou() throws Exception {
        String donoId = cadastrar("maria@email.com").at("/usuario/id").asString();
        String token = entrar("maria@email.com", "segredo123");

        String criado = mvc.perform(post("/api/doacoes").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"titulo\": \"Cadeira de rodas\"}"))
                .andExpect(status().is2xxSuccessful())
                .andReturn().getResponse().getContentAsString();
        String id = json.readTree(criado).get("id").asString();

        mvc.perform(put("/api/doacoes/" + id).header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"titulo": "Cadeira de rodas dobrável", "descricao": "Pouco usada",
                                 "localizacao": {"bairro": "Savassi", "cidade": "Belo Horizonte"}}
                                """))
                .andExpect(status().isOk());

        Document doacao = banco.getCollection("doacoes").find().first();
        assertThat(doacao).isNotNull();
        assertThat(doacao.getString("doadorId")).isEqualTo(donoId);
        assertThat(doacao.getString("situacao")).isEqualTo("RASCUNHO");
        assertThat(doacao.getString("titulo")).isEqualTo("Cadeira de rodas dobrável");
        assertThat(doacao.getString("descricao")).isEqualTo("Pouco usada");
        assertThat(doacao.get("localizacao", Document.class)).containsEntry("bairro", "Savassi");

        cadastrar("joao@email.com");
        String outro = entrar("joao@email.com", "segredo123");
        mvc.perform(delete("/api/doacoes/" + id).header("Authorization", "Bearer " + outro))
                .andExpect(status().isForbidden());
        assertThat(banco.getCollection("doacoes").countDocuments()).isEqualTo(1);

        mvc.perform(delete("/api/doacoes/" + id).header("Authorization", "Bearer " + token))
                .andExpect(status().is2xxSuccessful());
        assertThat(banco.getCollection("doacoes").countDocuments()).isZero();
    }

    private void pedido(String titulo, Urgencia urgencia, Instant cadastro) {
        var solicitacao = new Solicitacao("receptor-1", cadastro);
        solicitacao.setTitulo(titulo);
        solicitacao.setUrgencia(urgencia);
        banco.save(solicitacao);
    }

    private void doacao(String titulo, Instant publicacao, boolean publicar) {
        var doacao = new Doacao("doador-1", publicacao);
        doacao.setTitulo(titulo);
        if (publicar) {
            doacao.publicar(publicacao, Duration.ofDays(30));
        }
        banco.save(doacao);
    }

    private List<String> titulos(String rota) throws Exception {
        String resposta = mvc.perform(get(rota)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        List<String> titulos = new ArrayList<>();
        for (JsonNode item : json.readTree(resposta)) {
            titulos.add(item.get("titulo").asString());
        }
        return titulos;
    }

    @Test
    void pedidosRecentesVemComOsUrgentesPrimeiro() throws Exception {
        Instant base = Instant.parse("2026-10-01T12:00:00Z");
        pedido("Média antiga", Urgencia.MEDIA, base);
        pedido("Alta antiga", Urgencia.ALTA, base.plusSeconds(60));
        pedido("Baixa nova", Urgencia.BAIXA, base.plusSeconds(120));
        pedido("Alta nova", Urgencia.ALTA, base.plusSeconds(180));
        pedido("Média nova", Urgencia.MEDIA, base.plusSeconds(240));

        assertThat(titulos("/api/solicitacoes"))
                .containsExactly("Alta nova", "Alta antiga", "Média nova", "Média antiga", "Baixa nova");
        assertThat(titulos("/api/solicitacoes?limite=3")).containsExactly("Alta nova", "Alta antiga", "Média nova");
        assertThat(titulos("/api/solicitacoes?limite=0")).containsExactly("Alta nova");
    }

    @Test
    void doacoesDisponiveisVemDaMaisRecenteSemRascunhos() throws Exception {
        Instant base = Instant.parse("2026-10-01T12:00:00Z");
        doacao("Antiga", base, true);
        doacao("Rascunho", base.plusSeconds(60), false);
        doacao("Nova", base.plusSeconds(120), true);

        assertThat(titulos("/api/doacoes")).containsExactly("Nova", "Antiga");
    }

    private JsonNode chamar(org.springframework.test.web.servlet.RequestBuilder requisicao, int status) throws Exception {
        String resposta = mvc.perform(requisicao).andExpect(status().is(status)).andReturn().getResponse().getContentAsString();
        return resposta.isEmpty() ? null : json.readTree(resposta);
    }

    @Test
    void conversaComMensagemNaoLidaELeituraGravadasNoBanco() throws Exception {
        String doadoraId = cadastrar("maria@email.com").at("/usuario/id").asString();
        String doadora = entrar("maria@email.com", "segredo123");
        cadastrar("joao@email.com");
        String interessado = entrar("joao@email.com", "segredo123");
        var doacao = new Doacao(doadoraId, Instant.now());
        doacao.setTitulo("Berço de madeira");
        doacao.publicar(Instant.now(), Duration.ofDays(30));
        String doacaoId = banco.save(doacao).getId();

        String inicio = "{\"doacaoId\": \"%s\"}".formatted(doacaoId);
        JsonNode conversa = chamar(post("/api/conversas").header("Authorization", "Bearer " + interessado)
                .contentType(MediaType.APPLICATION_JSON).content(inicio), 201);
        String conversaId = conversa.get("id").asString();
        assertThat(conversa.at("/item/titulo").asString()).isEqualTo("Berço de madeira");
        assertThat(conversa.get("outraPessoa").asString()).isEqualTo("Bazar da Paróquia");
        chamar(post("/api/conversas").header("Authorization", "Bearer " + interessado)
                .contentType(MediaType.APPLICATION_JSON).content(inicio), 200);
        assertThat(banco.getCollection("conversas").countDocuments()).isEqualTo(1);
        assertThat(temIndice("conversas", "interessadoId", "unique")).isTrue();
        assertThat(chamar(get("/api/conversas").header("Authorization", "Bearer " + doadora), 200)).isEmpty();

        chamar(post("/api/conversas/" + conversaId + "/mensagens").header("Authorization", "Bearer " + interessado)
                .contentType(MediaType.APPLICATION_JSON).content("{\"conteudo\": \"Oi! O berço ainda está disponível?\"}"), 201);

        JsonNode lista = chamar(get("/api/conversas").header("Authorization", "Bearer " + doadora), 200);
        assertThat(lista).hasSize(1);
        assertThat(lista.at("/0/naoLidas").asLong()).isEqualTo(1);
        assertThat(lista.at("/0/ultimaMensagem/conteudo").asString()).isEqualTo("Oi! O berço ainda está disponível?");
        assertThat(lista.at("/0/ultimaMensagem/minha").asBoolean()).isFalse();
        assertThat(chamar(get("/api/conversas/nao-lidas").header("Authorization", "Bearer " + doadora), 200)
                .get("total").asLong()).isEqualTo(1);
        assertThat(chamar(get("/api/conversas/nao-lidas").header("Authorization", "Bearer " + interessado), 200)
                .get("total").asLong()).isZero();

        chamar(post("/api/conversas/" + conversaId + "/leitura").header("Authorization", "Bearer " + doadora), 204);
        assertThat(chamar(get("/api/conversas/nao-lidas").header("Authorization", "Bearer " + doadora), 200)
                .get("total").asLong()).isZero();
        Document mensagem = banco.getCollection("mensagens").find().first();
        assertThat(mensagem.getBoolean("lida")).isTrue();
        assertThat(mensagem.getString("tipo")).isEqualTo("TEXTO");

        String enviadaEm = mensagem.getDate("enviadaEm").toInstant().toString();
        assertThat(chamar(get("/api/conversas/" + conversaId + "/mensagens").param("desde", enviadaEm)
                .header("Authorization", "Bearer " + doadora), 200)).hasSize(1);
        assertThat(chamar(get("/api/conversas/" + conversaId + "/mensagens")
                .param("desde", Instant.parse(enviadaEm).plusMillis(1).toString())
                .header("Authorization", "Bearer " + doadora), 200)).isEmpty();

        cadastrar("ana@email.com");
        String estranha = entrar("ana@email.com", "segredo123");
        chamar(get("/api/conversas/" + conversaId + "/mensagens").header("Authorization", "Bearer " + estranha), 404);
    }

    @Test
    void categoriasIniciaisSaoCriadasNaPrimeiraSubida() {
        assertThat(banco.getCollection("categorias").countDocuments()).isPositive();
    }

    private Doacao disponivelDe(String doadorId, String titulo) {
        var doacao = new Doacao(doadorId, Instant.parse("2026-10-01T12:00:00Z"));
        doacao.setTitulo(titulo);
        doacao.publicar(Instant.parse("2026-10-01T12:00:00Z"), Duration.ofDays(30));
        return banco.save(doacao);
    }

    private JsonNode acao(String metodoERota, String token, int esperado) throws Exception {
        var requisicao = post(metodoERota).header("Authorization", "Bearer " + token);
        String corpo = mvc.perform(requisicao).andExpect(status().is(esperado)).andReturn().getResponse().getContentAsString();
        return corpo.isBlank() ? null : json.readTree(corpo);
    }

    private Categoria categoriaQualquer() {
        return banco.findAll(Categoria.class).getFirst();
    }

    private void doacaoCompativel(String doadorId, Categoria categoria) {
        var doacao = new Doacao(doadorId, Instant.parse("2026-10-01T12:00:00Z"));
        doacao.setTitulo("Casaco de inverno");
        doacao.setCategoriaId(categoria.getId());
        doacao.setLocalizacao(new Localizacao("Centro", "São Paulo"));
        doacao.publicar(Instant.now(), Duration.ofDays(30));
        banco.save(doacao);
    }

    private String salvarPedido(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder requisicao,
            String token, Categoria categoria, int esperado) throws Exception {
        String corpo = """
                {"titulo": "Casaco para o frio", "categoriaId": "%s", "urgencia": "ALTA",
                 "localizacao": {"bairro": "Sé", "cidade": "sao paulo"}}
                """.formatted(categoria.getId());
        String resposta = mvc.perform(requisicao.header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().is(esperado)).andReturn().getResponse().getContentAsString();
        return json.readTree(resposta).get("id").asString();
    }

    private JsonNode sugestoes(String token) throws Exception {
        return json.readTree(mvc.perform(get("/api/combinacoes").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }

    @Test
    void pedidoCompativelGeraSugestaoSemRepetirEAceitarCriaOPedidoDoItem() throws Exception {
        String doadorId = cadastrar("doador@email.com").at("/usuario/id").asString();
        String receptorId = cadastrar("maria@email.com").at("/usuario/id").asString();
        String tokenMaria = entrar("maria@email.com", "segredo123");
        String tokenDoador = entrar("doador@email.com", "segredo123");
        Categoria categoria = categoriaQualquer();
        doacaoCompativel(doadorId, categoria);

        String pedido = salvarPedido(post("/api/solicitacoes"), tokenMaria, categoria, 201);
        salvarPedido(put("/api/solicitacoes/" + pedido), tokenMaria, categoria, 200);

        assertThat(banco.getCollection("combinacoes").countDocuments()).isEqualTo(1);
        assertThat(temIndice("combinacoes", "doacaoId", "unique")).isTrue();
        assertThat(sugestoes(tokenDoador)).isEmpty();
        JsonNode lista = sugestoes(tokenMaria);
        assertThat(lista).hasSize(1);
        assertThat(lista.toString()).doesNotContain(doadorId, receptorId);

        String reserva = acao("/api/combinacoes/" + lista.get(0).get("id").asString() + "/aceitar", tokenMaria, 200)
                .get("id").asString();

        assertThat(banco.getCollection("reservas").find().first().getObjectId("_id").toHexString()).isEqualTo(reserva);
        assertThat(banco.getCollection("combinacoes").find().first().getString("situacao")).isEqualTo("ACEITA");
        assertThat(sugestoes(tokenMaria)).isEmpty();
    }

    @Test
    void sugestaoRecusadaNaoVoltaQuandoOPedidoEEditado() throws Exception {
        String doadorId = cadastrar("doador@email.com").at("/usuario/id").asString();
        cadastrar("maria@email.com");
        String tokenMaria = entrar("maria@email.com", "segredo123");
        Categoria categoria = categoriaQualquer();
        doacaoCompativel(doadorId, categoria);
        String pedido = salvarPedido(post("/api/solicitacoes"), tokenMaria, categoria, 201);

        acao("/api/combinacoes/" + sugestoes(tokenMaria).get(0).get("id").asString() + "/recusar", tokenMaria, 204);
        salvarPedido(put("/api/solicitacoes/" + pedido), tokenMaria, categoria, 200);

        assertThat(banco.getCollection("combinacoes").countDocuments()).isEqualTo(1);
        assertThat(sugestoes(tokenMaria)).isEmpty();
        assertThat(banco.getCollection("reservas").countDocuments()).isZero();
    }

    @Test
    void soUmaDasConfirmacoesSimultaneasReservaADoacao() throws Exception {
        Doacao doacao = disponivelDe("doador-1", "Cadeira");
        int tentativas = 8;
        ExecutorService pool = Executors.newFixedThreadPool(tentativas);
        try {
            List<Callable<Boolean>> disputas = new ArrayList<>();
            for (int i = 0; i < tentativas; i++) {
                String reserva = "reserva-" + i;
                disputas.add(() -> doacoes.reservarSeDisponivel(doacao.getId(), reserva, "receptor-" + reserva, Instant.now()));
            }
            int vencedores = 0;
            for (Future<Boolean> resultado : pool.invokeAll(disputas)) {
                if (resultado.get()) {
                    vencedores++;
                }
            }
            assertThat(vencedores).isEqualTo(1);
        } finally {
            pool.shutdownNow();
        }

        Doacao gravada = banco.findById(doacao.getId(), Doacao.class);
        assertThat(gravada.getSituacao().name()).isEqualTo("RESERVADA");
        assertThat(gravada.getReservaId()).startsWith("reserva-");
        assertThat(gravada.getReceptorId()).isEqualTo("receptor-" + gravada.getReservaId());
    }

    @Test
    void cicloCompletoDaReservaGravaNoBancoEMostraNaVitrine() throws Exception {
        String doadorId = cadastrar("doador@email.com").at("/usuario/id").asString();
        String tokenDoador = entrar("doador@email.com", "segredo123");
        String receptorId = cadastrar("maria@email.com").at("/usuario/id").asString();
        String tokenMaria = entrar("maria@email.com", "segredo123");
        cadastrar("joao@email.com");
        String tokenJoao = entrar("joao@email.com", "segredo123");
        Doacao doacao = disponivelDe(doadorId, "Cadeira de rodas");
        String rota = "/api/doacoes/" + doacao.getId();

        String pedidoMaria = acao(rota + "/reservas", tokenMaria, 201).get("id").asString();
        String pedidoJoao = acao(rota + "/reservas", tokenJoao, 201).get("id").asString();
        acao(rota + "/reservas", tokenMaria, 409);
        acao(rota + "/reservas", tokenDoador, 409);
        assertThat(banco.getCollection("reservas").countDocuments()).isEqualTo(2);
        assertThat(temIndice("reservas", "doacaoId", "unique")).isTrue();

        acao("/api/reservas/" + pedidoMaria + "/confirmar", tokenMaria, 403);
        acao("/api/reservas/" + pedidoMaria + "/confirmar", tokenDoador, 200);
        acao("/api/reservas/" + pedidoJoao + "/confirmar", tokenDoador, 409);
        acao(rota + "/reservas", tokenJoao, 409);

        Document reservada = banco.getCollection("doacoes").find().first();
        assertThat(reservada.getString("situacao")).isEqualTo("RESERVADA");
        assertThat(reservada.getString("receptorId")).isEqualTo(receptorId);
        assertThat(reservada.getString("reservaId")).isEqualTo(pedidoMaria);
        assertThat(banco.getCollection("reservas").find(new Document("_id", new org.bson.types.ObjectId(pedidoJoao)))
                .first().getString("situacao")).isEqualTo("ENCERRADA");
        assertThat(titulos("/api/doacoes")).containsExactly("Cadeira de rodas");

        String vistaPeloDoador = mvc.perform(get(rota).header("Authorization", "Bearer " + tokenDoador))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(vistaPeloDoador).doesNotContain(receptorId);
        assertThat(json.readTree(vistaPeloDoador).get("souDoador").asBoolean()).isTrue();

        acao("/api/reservas/" + pedidoMaria + "/receber", tokenDoador, 403);
        acao("/api/reservas/" + pedidoMaria + "/receber", tokenMaria, 200);

        assertThat(banco.getCollection("doacoes").find().first().getString("situacao")).isEqualTo("ENTREGUE");
        assertThat(titulos("/api/doacoes")).isEmpty();
    }

    @Test
    void revogarDevolveADoacaoAVitrineComOsPedidosEncerradosPodendoPedirDeNovo() throws Exception {
        String doadorId = cadastrar("doador@email.com").at("/usuario/id").asString();
        String tokenDoador = entrar("doador@email.com", "segredo123");
        cadastrar("maria@email.com");
        String tokenMaria = entrar("maria@email.com", "segredo123");
        Doacao doacao = disponivelDe(doadorId, "Mesa");
        String rota = "/api/doacoes/" + doacao.getId();

        String pedido = acao(rota + "/reservas", tokenMaria, 201).get("id").asString();
        acao("/api/reservas/" + pedido + "/confirmar", tokenDoador, 200);
        acao("/api/reservas/" + pedido + "/revogar", tokenDoador, 200);

        assertThat(banco.getCollection("doacoes").find().first().getString("situacao")).isEqualTo("DISPONIVEL");
        assertThat(banco.getCollection("doacoes").find().first().getString("receptorId")).isNull();

        String novo = acao(rota + "/reservas", tokenMaria, 201).get("id").asString();
        assertThat(novo).isEqualTo(pedido);
        assertThat(banco.getCollection("reservas").countDocuments()).isEqualTo(1);
    }

    @Test
    void buscaEncontraPluralEPalavrasForaDeOrdem() throws Exception {
        Instant base = Instant.parse("2026-10-01T12:00:00Z");
        doacao("Carrinho de bebê dobrável", base, true);
        doacao("Mesa de jantar", base.plusSeconds(60), true);
        pedido("Roupas de frio para 24 crianças", Urgencia.ALTA, base);

        assertThat(titulos("/api/doacoes/buscar?q=carrinhos")).containsExactly("Carrinho de bebê dobrável");
        assertThat(titulos("/api/doacoes/buscar?q=bebe carrinho")).containsExactly("Carrinho de bebê dobrável");
        assertThat(titulos("/api/doacoes/buscar?q=carrinho de mesa")).isEmpty();
        assertThat(titulos("/api/solicitacoes/buscar?q=roupa de frio")).containsExactly("Roupas de frio para 24 crianças");
    }
}
