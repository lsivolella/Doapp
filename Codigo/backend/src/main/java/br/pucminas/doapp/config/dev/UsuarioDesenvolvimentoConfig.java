package br.pucminas.doapp.config.dev;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * Liga o usuário fixo de desenvolvimento, só no perfil {@code dev}. O {@code SecurityConfig} coloca o filtro na
 * cadeia de segurança quando ele existe.
 *
 * <p>TODO(#11): remover este pacote quando a autenticação por JWT entrar.
 */
@Configuration
@Profile("dev")
@EnableConfigurationProperties(UsuarioDesenvolvimentoProperties.class)
public class UsuarioDesenvolvimentoConfig {

    private static final Logger log = LoggerFactory.getLogger(UsuarioDesenvolvimentoConfig.class);

    @Bean
    UsuarioDesenvolvimentoFilter usuarioDesenvolvimentoFilter(UsuarioDesenvolvimentoProperties usuario) {
        log.warn("Usando o usuário fixo de desenvolvimento '{}' (id {}). Não use o perfil dev em produção.",
                usuario.nome(), usuario.id());
        return new UsuarioDesenvolvimentoFilter(usuario);
    }

    /** Impede que o Spring Boot registre o filtro também fora da cadeia de segurança. */
    @Bean
    FilterRegistrationBean<UsuarioDesenvolvimentoFilter> naoRegistrarUsuarioDesenvolvimentoFilter(
            UsuarioDesenvolvimentoFilter filtro) {
        var registro = new FilterRegistrationBean<>(filtro);
        registro.setEnabled(false);
        return registro;
    }
}
