package br.pucminas.doapp.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("usuarios")
public class Usuario {

    @Id
    private String id;

    private TipoConta tipo;

    private String nome;

    @Indexed(unique = true)
    private String email;

    private String telefone;

    private LocalizacaoConta localizacao;

    private InstituicaoDados instituicao;

    private String senhaHash;

    private Instant criadoEm;

    private int versaoSessao;

    private Instant senhaAlteradaEm;

    private Instant deletadoEm;

    protected Usuario() {
    }

    public Usuario(TipoConta tipo, String nome, String email, String telefone, LocalizacaoConta localizacao,
            InstituicaoDados instituicao, String senhaHash, Instant criadoEm) {
        this.tipo = tipo;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.localizacao = localizacao;
        this.instituicao = instituicao;
        this.senhaHash = senhaHash;
        this.criadoEm = criadoEm;
    }

    public Usuario(TipoConta tipo, String nome, String email, String telefone, LocalizacaoConta localizacao,
            String senhaHash, Instant criadoEm) {
        this(tipo, nome, email, telefone, localizacao, null, senhaHash, criadoEm);
    }

    public String getId() {
        return id;
    }

    public TipoConta getTipo() {
        return tipo;
    }

    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public String getTelefone() {
        return telefone;
    }

    public LocalizacaoConta getLocalizacao() {
        return localizacao;
    }

    public InstituicaoDados getInstituicao() {
        return instituicao;
    }

    public String getSenhaHash() {
        return senhaHash;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }

    public int getVersaoSessao() {
        return versaoSessao;
    }

    public Instant getSenhaAlteradaEm() {
        return senhaAlteradaEm;
    }

    public String nomePublico() {
        return tipo == TipoConta.INSTITUICAO ? nome : nome.strip().split("\\s+")[0];
    }

    public Instant getDeletadoEm() {
        return deletadoEm;
    }

    public void atualizar(String nome, String telefone, LocalizacaoConta localizacao, InstituicaoDados instituicao) {
        this.nome = nome;
        this.telefone = telefone;
        this.localizacao = localizacao;
        this.instituicao = instituicao;
    }

    public void verificarInstituicao(InstituicaoDados verificada) {
        this.instituicao = verificada;
    }

    public boolean instituicaoVerificada() {
        return instituicao != null && instituicao.verificada();
    }

    public void redefinirSenha(String novoHash, Instant agora) {
        this.senhaHash = novoHash;
        this.senhaAlteradaEm = agora;
        this.versaoSessao++;
    }

    public void reativar(TipoConta tipo, String nome, String telefone, LocalizacaoConta localizacao,
            InstituicaoDados instituicao, String senhaHash, Instant agora) {
        this.tipo = tipo;
        atualizar(nome, telefone, localizacao, instituicao);
        this.senhaHash = senhaHash;
        this.senhaAlteradaEm = agora;
        this.deletadoEm = null;
        this.versaoSessao++;
    }

    public void excluir(Instant agora) {
        this.deletadoEm = agora;
        this.versaoSessao++;
    }
}
