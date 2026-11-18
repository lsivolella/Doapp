package br.pucminas.doapp.service.cnpj;

import java.time.Clock;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.model.InstituicaoDados;
import br.pucminas.doapp.model.TipoInstituicao;
import br.pucminas.doapp.model.VerificacaoCnpj;

@Service
public class VerificacaoInstituicaoService {

    static final String CNPJ_INVALIDO = "Confira o CNPJ: os números não formam um CNPJ válido.";
    static final String CNPJ_DESCONHECIDO = "Não encontramos esse CNPJ na Receita Federal. Confira os números.";

    private static final Logger log = LoggerFactory.getLogger(VerificacaoInstituicaoService.class);

    private final ConsultaCnpj consulta;
    private final Clock relogio;

    public VerificacaoInstituicaoService(ConsultaCnpj consulta, Clock relogio) {
        this.consulta = consulta;
        this.relogio = relogio;
    }

    public InstituicaoDados montar(TipoInstituicao tipo, String responsavel, String cnpj, InstituicaoDados anterior) {
        String digitos = Cnpj.somenteDigitos(cnpj);
        if (digitos == null || digitos.isEmpty()) {
            return new InstituicaoDados(tipo, responsavel, null);
        }
        if (!Cnpj.valido(digitos)) {
            throw new DadosInvalidosException("cnpj", CNPJ_INVALIDO);
        }
        var dados = new InstituicaoDados(tipo, responsavel, digitos);
        if (jaVerificado(anterior, digitos)) {
            return dados.comVerificacao(anterior.razaoSocial(), anterior.verificacao(), anterior.verificadoEm());
        }
        return verificar(dados).orElseThrow(() -> new DadosInvalidosException("cnpj", CNPJ_DESCONHECIDO));
    }

    private static boolean jaVerificado(InstituicaoDados anterior, String cnpj) {
        return anterior != null && cnpj.equals(anterior.cnpj()) && anterior.verificacao() != null
                && anterior.verificacao() != VerificacaoCnpj.PENDENTE;
    }

    public InstituicaoDados reverificar(InstituicaoDados pendente) {
        return verificar(pendente)
                .orElseGet(() -> pendente.comVerificacao(null, VerificacaoCnpj.NAO_ATIVO, relogio.instant()));
    }

    private Optional<InstituicaoDados> verificar(InstituicaoDados dados) {
        try {
            return consulta.consultar(dados.cnpj()).map(receita -> dados.comVerificacao(receita.razaoSocial(),
                    receita.ativa() ? VerificacaoCnpj.VERIFICADO : VerificacaoCnpj.NAO_ATIVO, relogio.instant()));
        } catch (ConsultaCnpjIndisponivelException ex) {
            log.warn("Verificação de CNPJ adiada: {}", ex.getMessage());
            return Optional.of(dados.comVerificacao(dados.razaoSocial(), VerificacaoCnpj.PENDENTE, null));
        }
    }
}
