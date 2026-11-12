package br.pucminas.doapp.service;

import java.util.Objects;
import java.util.Optional;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.exception.AcessoNegadoException;
import br.pucminas.doapp.exception.NaoAutenticadoException;

@Service
public class ControleAcessoService {

    public String idUsuarioAtual() {
        Authentication autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacao == null || !autenticacao.isAuthenticated()
                || autenticacao instanceof AnonymousAuthenticationToken) {
            throw new NaoAutenticadoException("Entre na sua conta para continuar.");
        }
        return autenticacao.getName();
    }

    public Optional<String> idUsuarioOuVisitante() {
        try {
            return Optional.of(idUsuarioAtual());
        } catch (NaoAutenticadoException e) {
            return Optional.empty();
        }
    }

    public boolean ehDono(String donoId) {
        return Objects.equals(idUsuarioAtual(), donoId);
    }

    public void garantirDono(String donoId) {
        if (!ehDono(donoId)) {
            throw new AcessoNegadoException("Só quem criou este item pode alterá-lo.");
        }
    }
}
