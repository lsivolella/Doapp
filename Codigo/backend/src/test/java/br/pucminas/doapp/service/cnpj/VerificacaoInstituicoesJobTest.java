package br.pucminas.doapp.service.cnpj;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import br.pucminas.doapp.model.InstituicaoDados;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.TipoInstituicao;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.model.VerificacaoCnpj;
import br.pucminas.doapp.repository.UsuarioRepository;

class VerificacaoInstituicoesJobTest {

    static final Instant AGORA = Instant.parse("2026-11-16T12:00:00Z");

    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);

    private static Usuario pendente() {
        var instituicao = new InstituicaoDados(TipoInstituicao.RECEPTORA, "Aparecida", "11222333000181")
                .comVerificacao(null, VerificacaoCnpj.PENDENTE, null);
        return new Usuario(TipoConta.INSTITUICAO, "Bazar São José", "bazar@email.com", "3133334444",
                new LocalizacaoConta("Centro", "Belo Horizonte", "MG"), instituicao, "hash", AGORA);
    }

    private VerificacaoInstituicoesJob job(ConsultaCnpj consulta) {
        return new VerificacaoInstituicoesJob(usuarios,
                new VerificacaoInstituicaoService(consulta, Clock.fixed(AGORA, ZoneOffset.UTC)));
    }

    @Test
    void verificaAsPendentesQuandoABrasilApiVolta() {
        Usuario usuario = pendente();
        when(usuarios.findByInstituicaoVerificacao(VerificacaoCnpj.PENDENTE)).thenReturn(List.of(usuario));

        int resolvidas = job(cnpj -> Optional.of(new DadosCnpj("BAZAR SAO JOSE", true, "BH", "MG")))
                .reverificarPendentes();

        assertThat(resolvidas).isEqualTo(1);
        assertThat(usuario.instituicaoVerificada()).isTrue();
        verify(usuarios).save(usuario);
    }

    @Test
    void continuaPendenteSeABrasilApiSegueForaDoAr() {
        Usuario usuario = pendente();
        when(usuarios.findByInstituicaoVerificacao(VerificacaoCnpj.PENDENTE)).thenReturn(List.of(usuario));

        int resolvidas = job(cnpj -> {
            throw new ConsultaCnpjIndisponivelException("fora do ar", null);
        }).reverificarPendentes();

        assertThat(resolvidas).isZero();
        assertThat(usuario.getInstituicao().verificacao()).isEqualTo(VerificacaoCnpj.PENDENTE);
        verify(usuarios, never()).save(usuario);
    }
}
