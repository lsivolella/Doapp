package br.pucminas.doapp.config.dev;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;

/**
 * Usuário fixo de desenvolvimento, lido do bloco {@code doapp.dev.usuario} do {@code application.yml}.
 *
 * <p>TODO(#11): remover junto com {@link UsuarioDesenvolvimentoConfig} quando o login por JWT entrar.
 */
@Validated
@ConfigurationProperties("doapp.dev.usuario")
public record UsuarioDesenvolvimentoProperties(
        @NotBlank String id,
        @NotBlank String nome,
        @NotBlank String bairro,
        @NotBlank String cidade) {
}
