package br.pucminas.doapp.config.dev;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Autentica como o usuário fixo de desenvolvimento toda requisição que chega sem login.
 * O id vai como nome da autenticação, como o {@code ControleAcessoService} espera do futuro filtro de JWT.
 *
 * <p>TODO(#11): substituir pelo filtro de JWT.
 */
public class UsuarioDesenvolvimentoFilter extends OncePerRequestFilter {

    private final UsuarioDesenvolvimentoProperties usuario;

    public UsuarioDesenvolvimentoFilter(UsuarioDesenvolvimentoProperties usuario) {
        this.usuario = usuario;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            var contexto = SecurityContextHolder.createEmptyContext();
            contexto.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(usuario.id(), null, List.of()));
            SecurityContextHolder.setContext(contexto);
        }
        chain.doFilter(request, response);
    }
}
