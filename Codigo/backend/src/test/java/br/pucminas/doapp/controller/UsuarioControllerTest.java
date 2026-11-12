package br.pucminas.doapp.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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
import br.pucminas.doapp.dto.UsuarioResposta;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.repository.TokenRevogadoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.ContaService;

@WebMvcTest(UsuarioController.class)
@Import(SecurityConfig.class)
class UsuarioControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ContaService contas;

    @MockitoBean
    private TokenRevogadoRepository tokensRevogados;

    @MockitoBean
    private UsuarioRepository usuarios;

    @Test
    void semLoginDa401() throws Exception {
        mvc.perform(put("/api/usuarios/eu").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(contas);
    }

    @Test
    @WithMockUser
    void atualizaOsDados() throws Exception {
        when(contas.atualizar(any())).thenReturn(new UsuarioResposta("u1", TipoConta.PESSOA_FISICA, "Maria Souza",
                "maria@email.com", "31988887777", new LocalizacaoConta("Lourdes", "Belo Horizonte", "MG")));

        mvc.perform(put("/api/usuarios/eu").contentType(MediaType.APPLICATION_JSON).content("""
                {"nome": "Maria Souza", "telefone": "31988887777", "bairro": "Lourdes",
                 "cidade": "Belo Horizonte", "uf": "MG"}
                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Maria Souza"))
                .andExpect(jsonPath("$.senhaHash").doesNotExist());
    }

    @Test
    @WithMockUser
    void atualizacaoIncompletaDa400ComOsCampos() throws Exception {
        mvc.perform(put("/api/usuarios/eu").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[?(@.campo == 'nome')]").exists());
        verifyNoInteractions(contas);
    }

    @Test
    @WithMockUser
    void novaSenhaCurtaDa400() throws Exception {
        mvc.perform(put("/api/usuarios/eu/senha").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"senhaAtual\": \"segredo123\", \"novaSenha\": \"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("novaSenha"));
        verifyNoInteractions(contas);
    }

    @Test
    @WithMockUser
    void excluiAContaComConfirmacao() throws Exception {
        mvc.perform(delete("/api/usuarios/eu").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"confirmacao\": \"EXCLUIR\"}"))
                .andExpect(status().isNoContent());
        verify(contas).excluir("EXCLUIR");
    }
}
