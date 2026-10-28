package br.pucminas.doapp.config.dev;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

class UsuarioDesenvolvimentoFilterTest {

    private static final UsuarioDesenvolvimentoProperties USUARIO =
            new UsuarioDesenvolvimentoProperties("dev-1", "Pessoa Dev", "Ipiranga", "Belo Horizonte");

    private final UsuarioDesenvolvimentoFilter filtro = new UsuarioDesenvolvimentoFilter(USUARIO);

    @AfterEach
    void limparContexto() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void requisicaoSemLoginPassaASerDoUsuarioDeDesenvolvimento() throws Exception {
        Authentication autenticacao = executarFiltro();

        assertThat(autenticacao).isNotNull();
        assertThat(autenticacao.isAuthenticated()).isTrue();
        assertThat(autenticacao.getName()).isEqualTo("dev-1");
    }

    @Test
    void naoSobrescreveQuemJaEstaAutenticado() throws Exception {
        var contexto = SecurityContextHolder.createEmptyContext();
        contexto.setAuthentication(UsernamePasswordAuthenticationToken.authenticated("outra-pessoa", null, null));
        SecurityContextHolder.setContext(contexto);

        Authentication autenticacao = executarFiltro();

        assertThat(autenticacao.getName()).isEqualTo("outra-pessoa");
    }

    /** Roda o filtro e devolve a autenticação vista pelo próximo elo da cadeia. */
    private Authentication executarFiltro() throws Exception {
        var vista = new AtomicReference<Authentication>();
        var proximo = new HttpServlet() {
            @Override
            protected void service(HttpServletRequest req, HttpServletResponse res) {
                vista.set(SecurityContextHolder.getContext().getAuthentication());
            }
        };
        filtro.doFilter(new MockHttpServletRequest(), new MockHttpServletResponse(), new MockFilterChain(proximo));
        return vista.get();
    }
}
