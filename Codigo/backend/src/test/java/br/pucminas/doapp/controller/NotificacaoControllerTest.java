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
import br.pucminas.doapp.dto.NotificacaoResposta;
import br.pucminas.doapp.model.TipoNotificacao;
import br.pucminas.doapp.repository.TokenRevogadoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.NotificacaoService;

@WebMvcTest(NotificacaoController.class)
@Import(SecurityConfig.class)
class NotificacaoControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private NotificacaoService service;

    @MockitoBean
    private TokenRevogadoRepository tokensRevogados;

    @MockitoBean
    private UsuarioRepository usuarios;

    private static NotificacaoResposta resposta(boolean lida) {
        return new NotificacaoResposta("n1", TipoNotificacao.STATUS, "Seu pedido foi confirmado",
                "Combine a entrega.", "/reservas/r1", "/api/fotos/d1/f1.jpg", Instant.parse("2026-10-27T15:00:00Z"), lida);
    }

    @Test
    void semLoginDa401() throws Exception {
        mvc.perform(get("/api/notificacoes")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/notificacoes/nao-lidas")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser
    void listaComLimitePadrao() throws Exception {
        when(service.listar(50)).thenReturn(List.of(resposta(false)));

        mvc.perform(get("/api/notificacoes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].link").value("/reservas/r1"))
                .andExpect(jsonPath("$[0].fotoUrl").value("/api/fotos/d1/f1.jpg"))
                .andExpect(jsonPath("$[0].lida").value(false));
    }

    @Test
    @WithMockUser
    void devolveOTotalDeNaoLidas() throws Exception {
        when(service.contarNaoLidas()).thenReturn(2L);

        mvc.perform(get("/api/notificacoes/nao-lidas")).andExpect(jsonPath("$.total").value(2));
    }

    @Test
    @WithMockUser
    void marcaUmaEDepoisTodasComoLidas() throws Exception {
        when(service.marcarLida("n1")).thenReturn(resposta(true));

        mvc.perform(post("/api/notificacoes/n1/lida")).andExpect(jsonPath("$.lida").value(true));
        mvc.perform(post("/api/notificacoes/lidas")).andExpect(status().isNoContent());
        verify(service).marcarTodasLidas();
    }
}
