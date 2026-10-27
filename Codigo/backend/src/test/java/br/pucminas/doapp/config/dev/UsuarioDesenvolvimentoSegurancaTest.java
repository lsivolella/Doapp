package br.pucminas.doapp.config.dev;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.pucminas.doapp.config.SecurityConfig;
import br.pucminas.doapp.controller.CategoriaController;
import br.pucminas.doapp.service.CategoriaService;

/** No perfil dev (o padrão), uma escrita sem login não é barrada: ela usa o usuário fixo de desenvolvimento. */
@WebMvcTest(CategoriaController.class)
@Import({ SecurityConfig.class, UsuarioDesenvolvimentoConfig.class })
class UsuarioDesenvolvimentoSegurancaTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CategoriaService service;

    @Test
    void escritaSemLoginNaoDevolve401() throws Exception {
        int status = mvc.perform(post("/api/categorias")).andReturn().getResponse().getStatus();

        assertThat(status).isNotEqualTo(401);
    }
}
