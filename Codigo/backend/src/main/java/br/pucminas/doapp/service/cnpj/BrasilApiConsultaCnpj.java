package br.pucminas.doapp.service.cnpj;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import br.pucminas.doapp.config.BrasilApiProperties;

@Component
public class BrasilApiConsultaCnpj implements ConsultaCnpj {

    private static final int SITUACAO_ATIVA = 2;

    private final RestClient cliente;

    @Autowired
    public BrasilApiConsultaCnpj(BrasilApiProperties propriedades) {
        this(RestClient.builder().baseUrl(propriedades.url()).requestFactory(fabrica(propriedades)).build());
    }

    BrasilApiConsultaCnpj(RestClient cliente) {
        this.cliente = cliente;
    }

    private static SimpleClientHttpRequestFactory fabrica(BrasilApiProperties propriedades) {
        var fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(propriedades.tempoLimite());
        fabrica.setReadTimeout(propriedades.tempoLimite());
        return fabrica;
    }

    @Override
    public Optional<DadosCnpj> consultar(String cnpj) {
        try {
            RespostaCnpj resposta = cliente.get()
                    .uri("/cnpj/v1/{cnpj}", Cnpj.somenteDigitos(cnpj))
                    .retrieve()
                    .body(RespostaCnpj.class);
            if (resposta == null) {
                throw new ConsultaCnpjIndisponivelException("A BrasilAPI respondeu sem conteúdo.", null);
            }
            return Optional.of(new DadosCnpj(resposta.razaoSocial(), resposta.situacaoCadastral() == SITUACAO_ATIVA,
                    resposta.municipio(), resposta.uf()));
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode().isSameCodeAs(HttpStatus.NOT_FOUND)
                    || ex.getStatusCode().isSameCodeAs(HttpStatus.BAD_REQUEST)) {
                return Optional.empty();
            }
            throw new ConsultaCnpjIndisponivelException("A BrasilAPI recusou a consulta do CNPJ.", ex);
        } catch (RestClientException ex) {
            throw new ConsultaCnpjIndisponivelException("Não deu para consultar o CNPJ na BrasilAPI.", ex);
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record RespostaCnpj(
            @JsonProperty("razao_social") String razaoSocial,
            @JsonProperty("situacao_cadastral") Integer situacaoCadastral,
            String municipio,
            String uf) {
    }
}
