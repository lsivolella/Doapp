package br.pucminas.doapp.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.pucminas.doapp.config.SecurityConfig;
import br.pucminas.doapp.repository.TokenRevogadoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.compartilhamento.CompartilhamentoService;

@WebMvcTest(CompartilhamentoController.class)
@Import(SecurityConfig.class)
class CompartilhamentoControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CompartilhamentoService servico;

    @MockitoBean
    private TokenRevogadoRepository tokensRevogados;

    @MockitoBean
    private UsuarioRepository usuarios;

    @Test
    void previaDaDoacaoEhPublicaEmHtml() throws Exception {
        when(servico.doacao("d1")).thenReturn("<!doctype html><title>Cachecol</title>");

        mvc.perform(get("/api/compartilhar/doacoes/d1"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("text/html"))
                .andExpect(header().string("Cache-Control", "max-age=600, public"))
                .andExpect(content().string("<!doctype html><title>Cachecol</title>"));
    }

    @Test
    void previaDoPedidoEhPublica() throws Exception {
        when(servico.pedido("p1")).thenReturn("<!doctype html>");

        mvc.perform(get("/api/compartilhar/pedidos/p1")).andExpect(status().isOk());
    }
}
