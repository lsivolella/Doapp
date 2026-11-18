package br.pucminas.doapp.controller;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.pucminas.doapp.config.SecurityConfig;
import br.pucminas.doapp.dto.CombinacaoResposta;
import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.SituacaoCombinacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.Urgencia;
import br.pucminas.doapp.repository.TokenRevogadoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.CombinacaoService;

@WebMvcTest(CombinacaoController.class)
@Import(SecurityConfig.class)
class CombinacaoControllerTest {

    private static final Instant AGORA = Instant.parse("2026-11-08T15:00:00Z");

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CombinacaoService service;

    @MockitoBean
    private TokenRevogadoRepository tokensRevogados;

    @MockitoBean
    private UsuarioRepository usuarios;

    private static CombinacaoResposta sugestao() {
        return new CombinacaoResposta("c1", SituacaoCombinacao.SUGERIDA, AGORA,
                new CombinacaoResposta.PedidoResumo("s1", "Roupas de frio", Urgencia.ALTA), null);
    }

    @Test
    void visitanteNaoVeSugestoes() throws Exception {
        mvc.perform(get("/api/combinacoes")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser
    void listaAsSugestoesDoUsuario() throws Exception {
        when(service.listar(null)).thenReturn(List.of(sugestao()));

        mvc.perform(get("/api/combinacoes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("c1"))
                .andExpect(jsonPath("$[0].pedido.urgencia").value("ALTA"))
                .andExpect(jsonPath("$[0].receptorId").doesNotExist());
    }

    @Test
    @WithMockUser
    void filtraPorPedido() throws Exception {
        when(service.listar("s1")).thenReturn(List.of(sugestao()));

        mvc.perform(get("/api/combinacoes").param("solicitacaoId", "s1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].pedido.id").value("s1"));
    }

    @Test
    @WithMockUser
    void aceitarDevolveOPedidoCriado() throws Exception {
        ReservaResposta pedido = new ReservaResposta("r1", "d1", "Cachecol", SituacaoReserva.PENDENTE, null, AGORA, AGORA,
                null, null, null, null, false, true, null, null);
        when(service.aceitar("c1")).thenReturn(pedido);

        mvc.perform(post("/api/combinacoes/c1/aceitar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("r1"))
                .andExpect(jsonPath("$.situacao").value("PENDENTE"));
    }

    @Test
    @WithMockUser
    void aceitarDoacaoIndisponivelDa409() throws Exception {
        when(service.aceitar("c1")).thenThrow(new ConflitoException("Esta doação não está mais disponível."));

        mvc.perform(post("/api/combinacoes/c1/aceitar")).andExpect(status().isConflict());
    }

    @Test
    @WithMockUser
    void recusarDevolve204() throws Exception {
        mvc.perform(post("/api/combinacoes/c1/recusar")).andExpect(status().isNoContent());

        verify(service).recusar("c1");
    }

    @Test
    @WithMockUser
    void sugestaoDeOutraPessoaDa404() throws Exception {
        when(service.aceitar("c9")).thenThrow(new RecursoNaoEncontradoException("Sugestão não encontrada."));

        mvc.perform(post("/api/combinacoes/c9/aceitar")).andExpect(status().isNotFound());
    }
}
