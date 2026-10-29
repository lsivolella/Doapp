package br.pucminas.doapp.config;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import br.pucminas.doapp.exception.ErroResposta;
import br.pucminas.doapp.service.InstituicaoService;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.json.JsonMapper;

/**
 * Segurança da API: sem sessão (o login vai usar token), leitura pública e escrita só para usuários autenticados.
 * O filtro de JWT da autenticação deve ser registrado aqui com {@code http.addFilterBefore(...)}.
 */
@Configuration
public class SecurityConfig {

    private final JsonMapper jsonMapper;
    private final ObjectProvider<InstituicaoService> instituicaoService;

    public SecurityConfig(JsonMapper jsonMapper, ObjectProvider<InstituicaoService> instituicaoService) {
        this.jsonMapper = jsonMapper;
        this.instituicaoService = instituicaoService;
    }

    @Bean
    SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        var configuracao = http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> {})
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .sessionManagement(sessao -> sessao.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(regras -> regras
                        .requestMatchers("/actuator/health").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/instituicoes", "/api/auth/login").permitAll()
                        .requestMatchers("/api/instituicoes/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/**").permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(erros -> erros
                        .authenticationEntryPoint((req, res, ex) ->
                                escrever(res, HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar."))
                        .accessDeniedHandler((req, res, ex) ->
                                escrever(res, HttpStatus.FORBIDDEN, "Você não tem permissão para fazer isso.")))
                ;
        var service = instituicaoService.getIfAvailable();
        if (service != null) {
            configuracao.addFilterBefore(new TokenAuthenticationFilter(service),
                    UsernamePasswordAuthenticationFilter.class);
        }
        return configuracao.build();
    }

    @Bean
    CorsConfigurationSource cors(@Value("${doapp.cors.origens-permitidas}") List<String> origens) {
        var config = new CorsConfiguration();
        config.setAllowedOrigins(origens);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        var fonte = new UrlBasedCorsConfigurationSource();
        fonte.registerCorsConfiguration("/api/**", config);
        return fonte;
    }

    /** Usado para gravar e conferir senhas; a senha nunca é salva em texto. */
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    private void escrever(HttpServletResponse res, HttpStatus status, String mensagem) throws IOException {
        res.setStatus(status.value());
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        res.setCharacterEncoding("UTF-8");
        jsonMapper.writeValue(res.getOutputStream(), ErroResposta.de(status.value(), status.getReasonPhrase(), mensagem));
    }
}
