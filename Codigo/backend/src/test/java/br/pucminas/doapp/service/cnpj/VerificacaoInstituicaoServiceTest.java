package br.pucminas.doapp.service.cnpj;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.model.InstituicaoDados;
import br.pucminas.doapp.model.TipoInstituicao;
import br.pucminas.doapp.model.VerificacaoCnpj;

class VerificacaoInstituicaoServiceTest {

    static final Instant AGORA = Instant.parse("2026-11-16T12:00:00Z");
    static final String CNPJ = "11222333000181";

    private final List<String> consultados = new ArrayList<>();
    private Optional<DadosCnpj> resposta = Optional.empty();
    private boolean foraDoAr;

    private final VerificacaoInstituicaoService servico = new VerificacaoInstituicaoService(cnpj -> {
        consultados.add(cnpj);
        if (foraDoAr) {
            throw new ConsultaCnpjIndisponivelException("fora do ar", null);
        }
        return resposta;
    }, Clock.fixed(AGORA, ZoneOffset.UTC));

    private InstituicaoDados montar(String cnpj, InstituicaoDados anterior) {
        return servico.montar(TipoInstituicao.RECEPTORA, "Aparecida", cnpj, anterior);
    }

    @Test
    void cnpjAtivoGanhaOSeloEARazaoSocial() {
        resposta = Optional.of(new DadosCnpj("BAZAR SAO JOSE", true, "BELO HORIZONTE", "MG"));

        InstituicaoDados dados = montar("11.222.333/0001-81", null);

        assertThat(dados.cnpj()).isEqualTo(CNPJ);
        assertThat(dados.razaoSocial()).isEqualTo("BAZAR SAO JOSE");
        assertThat(dados.verificacao()).isEqualTo(VerificacaoCnpj.VERIFICADO);
        assertThat(dados.verificadoEm()).isEqualTo(AGORA);
        assertThat(dados.verificada()).isTrue();
    }

    @Test
    void cnpjBaixadoNaoGanhaOSelo() {
        resposta = Optional.of(new DadosCnpj("ANTIGA ONG", false, "CONTAGEM", "MG"));

        InstituicaoDados dados = montar(CNPJ, null);

        assertThat(dados.verificacao()).isEqualTo(VerificacaoCnpj.NAO_ATIVO);
        assertThat(dados.verificada()).isFalse();
    }

    @Test
    void semCnpjNaoConsultaNada() {
        InstituicaoDados dados = montar("  ", null);

        assertThat(dados).isEqualTo(new InstituicaoDados(TipoInstituicao.RECEPTORA, "Aparecida", null));
        assertThat(consultados).isEmpty();
    }

    @Test
    void digitosErradosSaoRecusadosSemConsultar() {
        assertThatThrownBy(() -> montar("11222333000182", null))
                .isInstanceOfSatisfying(DadosInvalidosException.class, erro -> {
                    assertThat(erro.getCampos().getFirst().campo()).isEqualTo("cnpj");
                    assertThat(erro.getCampos().getFirst().mensagem())
                            .isEqualTo(VerificacaoInstituicaoService.CNPJ_INVALIDO);
                });
        assertThat(consultados).isEmpty();
    }

    @Test
    void cnpjQueAReceitaNaoConheceERecusado() {
        assertThatThrownBy(() -> montar(CNPJ, null))
                .isInstanceOfSatisfying(DadosInvalidosException.class, erro -> assertThat(
                        erro.getCampos().getFirst().mensagem()).isEqualTo(VerificacaoInstituicaoService.CNPJ_DESCONHECIDO));
    }

    @Test
    void brasilApiForaDoArDeixaPendenteSemTravarOCadastro() {
        foraDoAr = true;

        InstituicaoDados dados = montar(CNPJ, null);

        assertThat(dados.verificacao()).isEqualTo(VerificacaoCnpj.PENDENTE);
        assertThat(dados.verificadoEm()).isNull();
    }

    @Test
    void mesmoCnpjJaVerificadoNaoConsultaDeNovo() {
        var anterior = new InstituicaoDados(TipoInstituicao.AMBAS, "José", CNPJ)
                .comVerificacao("BAZAR SAO JOSE", VerificacaoCnpj.VERIFICADO, AGORA.minusSeconds(3600));

        InstituicaoDados dados = montar(CNPJ, anterior);

        assertThat(consultados).isEmpty();
        assertThat(dados.tipoInstituicao()).isEqualTo(TipoInstituicao.RECEPTORA);
        assertThat(dados.verificacao()).isEqualTo(VerificacaoCnpj.VERIFICADO);
        assertThat(dados.razaoSocial()).isEqualTo("BAZAR SAO JOSE");
    }

    @Test
    void trocarDeCnpjConsultaDeNovo() {
        resposta = Optional.of(new DadosCnpj("NOVA ONG", true, "BELO HORIZONTE", "MG"));
        var anterior = new InstituicaoDados(TipoInstituicao.AMBAS, "José", "33000167000101")
                .comVerificacao("OUTRA", VerificacaoCnpj.VERIFICADO, AGORA);

        InstituicaoDados dados = montar(CNPJ, anterior);

        assertThat(consultados).containsExactly(CNPJ);
        assertThat(dados.razaoSocial()).isEqualTo("NOVA ONG");
    }

    @Test
    void pendenteEConsultadoDeNovoAoSalvar() {
        resposta = Optional.of(new DadosCnpj("BAZAR SAO JOSE", true, "BELO HORIZONTE", "MG"));
        var anterior = new InstituicaoDados(TipoInstituicao.AMBAS, "José", CNPJ)
                .comVerificacao(null, VerificacaoCnpj.PENDENTE, null);

        assertThat(montar(CNPJ, anterior).verificacao()).isEqualTo(VerificacaoCnpj.VERIFICADO);
    }

    @Test
    void reverificarCnpjQueSumiuDaReceitaTiraOSelo() {
        var pendente = new InstituicaoDados(TipoInstituicao.AMBAS, "José", CNPJ)
                .comVerificacao(null, VerificacaoCnpj.PENDENTE, null);

        assertThat(servico.reverificar(pendente).verificacao()).isEqualTo(VerificacaoCnpj.NAO_ATIVO);
    }
}
