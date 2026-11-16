package br.pucminas.doapp.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.pucminas.doapp.config.SecurityConfig;
import br.pucminas.doapp.repository.TokenRevogadoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.push.EnvioPush;
import br.pucminas.doapp.service.push.InscricoesPush;

@WebMvcTest(PushController.class)
@Import(SecurityConfig.class)
class PushControllerTest {

    private static final String INSCRICAO = """
            {"endpoint":"https://fcm.googleapis.com/fcm/send/abc","expirationTime":null,
             "keys":{"p256dh":"BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4","auth":"BTBZMqHH6r4Tts7J_aSIgg"}}
            """;

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private EnvioPush envio;

    @MockitoBean
    private InscricoesPush inscricoes;

    @MockitoBean
    private TokenRevogadoRepository tokensRevogados;

    @MockitoBean
    private UsuarioRepository usuarios;

    @Test
    void chavePublicaEhPublica() throws Exception {
        when(envio.chavePublica()).thenReturn("BBQ");

        mvc.perform(get("/api/push/chave"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.chavePublica").value("BBQ"));
    }

    @Test
    @WithMockUser
    void inscreveOAparelhoNoFormatoDoNavegador() throws Exception {
        mvc.perform(post("/api/push/inscricoes").contentType(MediaType.APPLICATION_JSON).content(INSCRICAO))
                .andExpect(status().isNoContent());
        verify(inscricoes).inscrever(any());
    }

    @Test
    void semLoginNaoInscreve() throws Exception {
        mvc.perform(post("/api/push/inscricoes").contentType(MediaType.APPLICATION_JSON).content(INSCRICAO))
                .andExpect(status().isUnauthorized());
        verify(inscricoes, never()).inscrever(any());
    }

    @Test
    @WithMockUser
    void desativaOAparelho() throws Exception {
        mvc.perform(delete("/api/push/inscricoes").param("endpoint", "https://fcm.googleapis.com/fcm/send/abc"))
                .andExpect(status().isNoContent());
        verify(inscricoes).cancelar("https://fcm.googleapis.com/fcm/send/abc");
    }
}
