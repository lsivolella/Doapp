package br.pucminas.doapp.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Path;
import java.time.Clock;
import java.time.Duration;
import java.time.ZoneId;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.util.unit.DataSize;

import br.pucminas.doapp.config.dev.UsuarioDesenvolvimentoConfig;
import br.pucminas.doapp.config.dev.UsuarioDesenvolvimentoFilter;
import br.pucminas.doapp.config.dev.UsuarioDesenvolvimentoProperties;

/** Confere que o {@code application.yml} carrega as configurações da forma esperada. */
class ConfiguracaoTest {

    private final ApplicationContextRunner contexto = new ApplicationContextRunner()
            .withInitializer(new ConfigDataApplicationContextInitializer())
            .withUserConfiguration(AplicacaoConfig.class, UsuarioDesenvolvimentoConfig.class);

    @Test
    void carregaAsRegrasDeDoacao() {
        contexto.run(ctx -> {
            var doacoes = ctx.getBean(DoacaoProperties.class);

            assertThat(doacoes.prazoDisponivel()).isEqualTo(Duration.ofDays(30));
            assertThat(doacoes.tituloMaximo()).isEqualTo(90);
            assertThat(doacoes.descricaoMaximo()).isEqualTo(300);
            assertThat(doacoes.tagsMaximo()).isEqualTo(5);
            assertThat(doacoes.fotos().diretorio().normalize()).isEqualTo(Path.of("uploads", "fotos"));
            assertThat(doacoes.fotos().minimo()).isEqualTo(1);
            assertThat(doacoes.fotos().maximo()).isEqualTo(10);
            assertThat(doacoes.fotos().tamanhoMaximo()).isEqualTo(DataSize.ofMegabytes(5));
            assertThat(doacoes.fotos().tiposPermitidos()).containsExactly("image/jpeg", "image/png", "image/webp");
        });
    }

    @Test
    void relogioUsaOFusoDaAplicacao() {
        contexto.run(ctx -> assertThat(ctx.getBean(Clock.class).getZone()).isEqualTo(ZoneId.of("America/Sao_Paulo")));
    }

    @Test
    void semPerfilInformadoLigaOUsuarioDeDesenvolvimento() {
        contexto.run(ctx -> {
            assertThat(ctx).hasSingleBean(UsuarioDesenvolvimentoFilter.class);
            assertThat(ctx.getBean(UsuarioDesenvolvimentoProperties.class).id()).isEqualTo("000000000000000000000001");
        });
    }

    @Test
    void foraDoPerfilDevNaoHaUsuarioDeDesenvolvimento() {
        contexto.withPropertyValues("spring.profiles.active=prod")
                .run(ctx -> assertThat(ctx).doesNotHaveBean(UsuarioDesenvolvimentoFilter.class));
    }
}
