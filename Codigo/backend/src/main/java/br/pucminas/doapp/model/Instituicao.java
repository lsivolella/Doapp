package br.pucminas.doapp.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("instituicoes")
public class Instituicao {

    @Id
    private String id;
    private Long codigo;
    private ETipo tipo;
    private String responsavel;
    private String cnpj;
    private Endereco endereco;
    private String senha;

    protected Instituicao() {
    }

    public Instituicao(Long codigo, ETipo tipo, String responsavel, String cnpj,
            Endereco endereco, String senha) {
        this.codigo = codigo;
        this.tipo = tipo;
        this.responsavel = responsavel;
        this.cnpj = cnpj;
        this.endereco = endereco;
        this.senha = senha;
    }

    public String getId() { return id; }
    public Long getCodigo() { return codigo; }
    public ETipo getTipo() { return tipo; }
    public String getResponsavel() { return responsavel; }
    public String getCnpj() { return cnpj; }
    public Endereco getEndereco() { return endereco; }
    public String getSenha() { return senha; }

    public void atualizar(ETipo tipo, String responsavel, String cnpj, Endereco endereco) {
        this.tipo = tipo;
        this.responsavel = responsavel;
        this.cnpj = cnpj;
        this.endereco = endereco;
    }

    public void alterarSenha(String senha) {
        this.senha = senha;
    }
}
