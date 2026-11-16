package br.pucminas.doapp.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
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
import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.exception.AcessoNegadoException;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.repository.TokenRevogadoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.ReservaService;

@WebMvcTest(ReservaController.class)
@Import(SecurityConfig.class)
class ReservaControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ReservaService service;

    @MockitoBean
    private TokenRevogadoRepository tokensRevogados;

    @MockitoBean
    private UsuarioRepository usuarios;

    @Test
    @WithMockUser
    void pedirDevolve201ComLocationESemIdDoReceptor() throws Exception {
        when(service.pedir("d1")).thenReturn(resposta("r1", SituacaoReserva.PENDENTE));

        mvc.perform(post("/api/doacoes/d1/reservas"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/reservas/r1"))
                .andExpect(jsonPath("$.id").value("r1"))
                .andExpect(jsonPath("$.situacao").value("PENDENTE"))
                .andExpect(jsonPath("$.receptorId").doesNotExist());
    }

    @Test
    @WithMockUser
    void doadorConfirmaAEntregaComOCodigo() throws Exception {
        when(service.entregarComCodigo("r1", "482913")).thenReturn(resposta("r1", SituacaoReserva.ENTREGUE));

        mvc.perform(post("/api/reservas/r1/entregar").contentType(MediaType.APPLICATION_JSON).content("{\"codigo\":\"482 913\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.situacao").value("ENTREGUE"));
        verify(service).entregarComCodigo("r1", "482913");
    }

    @Test
    @WithMockUser
    void codigoComMenosDeSeisNumerosNemChegaAoServico() throws Exception {
        mvc.perform(post("/api/reservas/r1/entregar").contentType(MediaType.APPLICATION_JSON).content("{\"codigo\":\"12a\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("codigo"));
        verify(service, never()).entregarComCodigo(any(), any());
    }

    @Test
    @WithMockUser
    void doadorListaOsPedidosDaDoacao() throws Exception {
        when(service.listarDaDoacao("d1")).thenReturn(List.of(resposta("r1", SituacaoReserva.PENDENTE)));

        mvc.perform(get("/api/doacoes/d1/reservas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].receptorNome").value("Maria"));
    }

    @Test
    @WithMockUser
    void listaOsPedidosDoUsuarioSemConfundirComUmId() throws Exception {
        when(service.listarMinhas()).thenReturn(List.of(resposta("r1", SituacaoReserva.CONFIRMADA)));

        mvc.perform(get("/api/reservas/minhas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].situacao").value("CONFIRMADA"));
    }

    @Test
    @WithMockUser
    void asAcoesDoCicloChamamOServico() throws Exception {
        when(service.confirmar("r1")).thenReturn(resposta("r1", SituacaoReserva.CONFIRMADA));
        when(service.revogar("r1")).thenReturn(resposta("r1", SituacaoReserva.REVOGADA));
        when(service.cancelar("r1")).thenReturn(resposta("r1", SituacaoReserva.CANCELADA));
        when(service.receber("r1")).thenReturn(resposta("r1", SituacaoReserva.ENTREGUE));

        mvc.perform(post("/api/reservas/r1/confirmar")).andExpect(jsonPath("$.situacao").value("CONFIRMADA"));
        mvc.perform(post("/api/reservas/r1/revogar")).andExpect(jsonPath("$.situacao").value("REVOGADA"));
        mvc.perform(post("/api/reservas/r1/cancelar")).andExpect(jsonPath("$.situacao").value("CANCELADA"));
        mvc.perform(post("/api/reservas/r1/receber")).andExpect(jsonPath("$.situacao").value("ENTREGUE"));

        verify(service).confirmar("r1");
        verify(service).receber("r1");
    }

    @Test
    @WithMockUser
    void errosDoServicoViramOsStatusCertos() throws Exception {
        when(service.confirmar("r1")).thenThrow(new ConflitoException("Esta doação já está reservada."));
        when(service.revogar("r1")).thenThrow(new AcessoNegadoException("Só o doador pode fazer isso."));
        when(service.buscar("x")).thenThrow(new RecursoNaoEncontradoException("Pedido não encontrado."));

        mvc.perform(post("/api/reservas/r1/confirmar")).andExpect(status().isConflict());
        mvc.perform(post("/api/reservas/r1/revogar")).andExpect(status().isForbidden());
        mvc.perform(get("/api/reservas/x")).andExpect(status().isNotFound());
    }

    @Test
    void semLoginTodasAsRotasDevolvem401() throws Exception {
        mvc.perform(post("/api/doacoes/d1/reservas")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/doacoes/d1/reservas")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/reservas/minhas")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/reservas/r1")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/reservas/r1/confirmar")).andExpect(status().isUnauthorized());
    }

    private static ReservaResposta resposta(String id, SituacaoReserva situacao) {
        Instant agora = Instant.parse("2026-11-06T12:00:00Z");
        return new ReservaResposta(id, "d1", "Cachecol vermelho", situacao, "Maria", agora, agora, null, null, null,
                null, true, false, null, null);
    }
}
