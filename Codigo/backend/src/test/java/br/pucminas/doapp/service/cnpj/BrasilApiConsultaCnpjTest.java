package br.pucminas.doapp.service.cnpj;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withResourceNotFound;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class BrasilApiConsultaCnpjTest {

    private static final String URL = "https://brasilapi.teste/api/cnpj/v1/11222333000181";

    private MockRestServiceServer servidor;
    private BrasilApiConsultaCnpj consulta;

    @BeforeEach
    void preparar() {
        RestClient.Builder construtor = RestClient.builder().baseUrl("https://brasilapi.teste/api");
        servidor = MockRestServiceServer.bindTo(construtor).build();
        consulta = new BrasilApiConsultaCnpj(construtor.build());
    }

    @Test
    void leARazaoSocialEASituacaoAtiva() {
        servidor.expect(requestTo(URL)).andRespond(withSuccess("""
                {"cnpj":"11222333000181","razao_social":"BAZAR SAO JOSE","situacao_cadastral":2,
                 "descricao_situacao_cadastral":"ATIVA","municipio":"BELO HORIZONTE","uf":"MG","qsa":[]}
                """, MediaType.APPLICATION_JSON));

        assertThat(consulta.consultar("11.222.333/0001-81"))
                .contains(new DadosCnpj("BAZAR SAO JOSE", true, "BELO HORIZONTE", "MG"));
    }

    @Test
    void situacaoDiferenteDeAtivaNaoEAtiva() {
        servidor.expect(requestTo(URL)).andRespond(withSuccess("""
                {"razao_social":"ANTIGA ONG","situacao_cadastral":8,"municipio":"CONTAGEM","uf":"MG"}
                """, MediaType.APPLICATION_JSON));

        assertThat(consulta.consultar("11222333000181")).hasValueSatisfying(dados -> assertThat(dados.ativa()).isFalse());
    }

    @Test
    void cnpjInexistenteVoltaVazio() {
        servidor.expect(requestTo(URL)).andRespond(withResourceNotFound());

        assertThat(consulta.consultar("11222333000181")).isEmpty();
    }

    @Test
    void erroDoServidorViraIndisponivel() {
        servidor.expect(requestTo(URL)).andRespond(withServerError());

        assertThatThrownBy(() -> consulta.consultar("11222333000181"))
                .isInstanceOf(ConsultaCnpjIndisponivelException.class);
    }
}
