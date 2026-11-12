package br.pucminas.doapp.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.pucminas.doapp.config.SecurityConfig;
import br.pucminas.doapp.dto.ConversaRequisicao;
import br.pucminas.doapp.dto.ConversaResposta;
import br.pucminas.doapp.dto.ConversaResposta.Item;
import br.pucminas.doapp.dto.ConversaResposta.TipoItem;
import br.pucminas.doapp.dto.MensagemRequisicao;
import br.pucminas.doapp.dto.MensagemResposta;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.repository.TokenRevogadoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.ConversaService;
import br.pucminas.doapp.service.ConversaService.ConversaIniciada;

@WebMvcTest(ConversaController.class)
@Import(SecurityConfig.class)
class ConversaControllerTest {

    private static final Instant AGORA = Instant.parse("2026-11-09T15:00:00Z");

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ConversaService service;

    @MockitoBean
    private TokenRevogadoRepository tokensRevogados;

    @MockitoBean
    private UsuarioRepository usuarios;

    private static ConversaResposta conversa(String id) {
        return new ConversaResposta(id, new Item(TipoItem.DOACAO, "d1", "Cachecol vermelho", null, "DISPONIVEL"),
                "Gabriela", false, null, 0, null, AGORA, AGORA);
    }

    @Test
    void semLoginNemAListaDeConversasAparece() throws Exception {
        mvc.perform(get("/api/conversas")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/conversas/c1/mensagens")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser
    void conversaNovaDevolve201ComLocation() throws Exception {
        when(service.iniciar(new ConversaRequisicao("d1", null, null)))
                .thenReturn(new ConversaIniciada(conversa("c1"), true));

        mvc.perform(post("/api/conversas").contentType(MediaType.APPLICATION_JSON).content("{\"doacaoId\": \"d1\"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/conversas/c1"))
                .andExpect(jsonPath("$.outraPessoa").value("Gabriela"))
                .andExpect(jsonPath("$.autorId").doesNotExist())
                .andExpect(jsonPath("$.participantes").doesNotExist());
    }

    @Test
    @WithMockUser
    void conversaQueJaExistiaDevolve200() throws Exception {
        when(service.iniciar(any())).thenReturn(new ConversaIniciada(conversa("c1"), false));

        mvc.perform(post("/api/conversas").contentType(MediaType.APPLICATION_JSON).content("{\"doacaoId\": \"d1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("c1"));
    }

    @Test
    @WithMockUser
    void consultaPeriodicaPassaOInstanteParaOServico() throws Exception {
        Instant desde = Instant.parse("2026-11-09T15:00:01.250Z");
        when(service.mensagens("c1", desde))
                .thenReturn(List.of(new MensagemResposta("m1", "Oi", desde, true, false)));

        mvc.perform(get("/api/conversas/c1/mensagens").param("desde", "2026-11-09T15:00:01.250Z"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].conteudo").value("Oi"))
                .andExpect(jsonPath("$[0].minha").value(true))
                .andExpect(jsonPath("$[0].remetenteId").doesNotExist());
    }

    @Test
    @WithMockUser
    void enviarDevolve201EMensagemVaziaDevolve400() throws Exception {
        when(service.enviar("c1", new MensagemRequisicao("Oi")))
                .thenReturn(new MensagemResposta("m1", "Oi", AGORA, true, false));
        when(service.enviar("c1", new MensagemRequisicao(" ")))
                .thenThrow(new DadosInvalidosException("conteudo", "Escreva uma mensagem."));

        mvc.perform(post("/api/conversas/c1/mensagens").contentType(MediaType.APPLICATION_JSON).content("{\"conteudo\": \"Oi\"}"))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/conversas/c1/mensagens").contentType(MediaType.APPLICATION_JSON).content("{\"conteudo\": \" \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("conteudo"));
    }

    @Test
    @WithMockUser
    void marcarComoLidasDevolve204() throws Exception {
        mvc.perform(post("/api/conversas/c1/leitura")).andExpect(status().isNoContent());
        verify(service).marcarComoLidas("c1");
    }

    @Test
    @WithMockUser
    void conversaDeOutrasPessoasDevolve404() throws Exception {
        when(service.buscar("c9")).thenThrow(new RecursoNaoEncontradoException("Conversa não encontrada."));

        mvc.perform(get("/api/conversas/c9")).andExpect(status().isNotFound());
    }
}
