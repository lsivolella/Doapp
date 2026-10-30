package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.TipoInstituicao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.AssertTrue;

public record ContaAtualizacao(
        @NotBlank(message = "Informe seu nome.")
        @Size(min = 2, max = 100, message = "Informe seu nome.")
        String nome,

        @NotBlank(message = "Informe o telefone com DDD.")
        @Pattern(regexp = "\\d{10,11}", message = "Informe o telefone com DDD.")
        String telefone,

        @NotBlank(message = "Informe o bairro.")
        @Size(min = 2, max = 60, message = "Informe o bairro.")
        String bairro,

        @NotBlank(message = "Informe a cidade.")
        @Size(min = 2, max = 60, message = "Informe a cidade.")
        String cidade,

        @NotBlank(message = "Informe o estado.")
        @Pattern(regexp = CadastroRequisicao.UFS, message = "Informe o estado.")
        String uf,

        TipoInstituicao tipoInstituicao,
        String responsavel,
        String cnpj) {

    public ContaAtualizacao {
        nome = CadastroRequisicao.aparar(nome);
        telefone = telefone == null ? null : telefone.replaceAll("\\D", "");
        bairro = CadastroRequisicao.aparar(bairro);
        cidade = CadastroRequisicao.aparar(cidade);
        uf = uf == null ? null : uf.strip().toUpperCase(java.util.Locale.ROOT);
        responsavel = CadastroRequisicao.aparar(responsavel);
        cnpj = CadastroRequisicao.aparar(cnpj);
    }

    @AssertTrue(message = "Informe o tipo de instituição e o responsável.")
    public boolean dadosDaInstituicaoValidos() {
        return tipoInstituicao == null || (tipoInstituicao != null && responsavel != null && !responsavel.isBlank());
    }
}
