# Modelo de dados de objetos

Modelo de dados do Doapp no MongoDB: coleções, atributos com os tipos, relacionamentos (referência ou embutido) com as justificativas e a ligação com as regras do minimundo.

* **[modelo-de-dados.html](modelo-de-dados.html)**: documento completo, com diagrama, tabelas de atributos, índices, exemplos de documentos, relacionamentos justificados e regras do minimundo. Baixe e abra no navegador (também imprime em PDF).
* **[diagrama.png](diagrama.png)**: o diagrama em imagem.

As coleções `usuarios`, `categorias`, `doacoes`, `solicitacoes`, `reservas`, `combinacoes`, `conversas`, `mensagens`, `notificacoes`, `tokens_revogados` e `redefinicoes_senha` já estão implementadas no código. `avaliacoes` está planejada para a Sprint 3.

**Exclusão lógica (soft delete):** `usuarios`, `doacoes` e `solicitacoes` têm o campo `deletadoEm`. Excluir não apaga o documento, só marca a data; as consultas públicas ignoram o que tem `deletadoEm` preenchido. A conta é reativada quando a pessoa se cadastra de novo com o mesmo e-mail (passa pelo credenciamento e o cadastro é atualizado), e doações e pedidos podem ser reativados pelo menu. Na conta, a exclusão já está implementada (#12); a reativação e a exclusão de doações e pedidos entram com a #40.

## Revisão da Sprint 2

A 1ª versão é de 29/10/2026 (Sprint 1). A versão revisada, de 12/11/2026, traz:

* **Nova coleção `reservas` (#18):** vários receptores podem pedir o mesmo item e o doador escolhe um; cada pedido tem situação e histórico próprios. A doação ganhou `reservaId`, `reservadaEm` e `entregueEm`.
* **Situação `A_CAMINHO` removida (#18):** o fluxo da doação ficou disponível → reservada → entregue.
* **Exclusão lógica com `deletadoEm` (#12, #40):** excluir não apaga o histórico de reservas e conversas de outras pessoas e permite reativar.
* **`usuarios.instituicao` = { tipoInstituicao, responsavel, cnpj } (#12):** a instituição é uma conta como as outras, com os dados embutidos, em vez de uma coleção com login próprio. O `endereco` saiu: o local já está em `localizacao`.
* **`conversas` com `autorId` e `interessadoId` (#16):** uma conversa por item e interessado, ordenada pela última atividade.
* **`notificacoes` com `fotoUrl` (#21).**
* **`combinacoes`, `conversas`, `mensagens` e `notificacoes`**, planejadas na 1ª versão, foram implementadas e conferidas com o código.

## Diagrama

```mermaid
erDiagram
    USUARIOS {
        ObjectId _id PK
        string tipo
        string nome
        string email UK
        string telefone
        object localizacao "embutido"
        string senhaHash
        int versaoSessao
        date criadoEm
        date senhaAlteradaEm
        object instituicao "embutido, Sprint 2"
        bool verificado "Sprint 3"
        date deletadoEm "Exclusão lógica"
    }
    CATEGORIAS {
        ObjectId _id PK
        string nome UK
    }
    DOACOES {
        ObjectId _id PK
        ObjectId doadorId FK "→ usuarios"
        string titulo
        string descricao
        array fotos "embutido"
        ObjectId categoriaId FK "→ categorias"
        array tags
        string condicao
        array formasEntrega
        date validade
        bool naoPerecivel
        object localizacao "embutido"
        string situacao
        date dataCadastro
        date atualizadaEm
        date publicadaEm
        date expiraEm
        ObjectId receptorId FK "→ usuarios, preenchido ao confirmar a reserva"
        ObjectId reservaId FK "→ reservas"
        date reservadaEm
        date entregueEm
        ObjectId solicitacaoId FK "→ solicitacoes, Sprint 2"
        date deletadoEm "Exclusão lógica"
    }
    SOLICITACOES {
        ObjectId _id PK
        ObjectId receptorId FK "→ usuarios"
        string titulo
        string descricao
        ObjectId categoriaId FK "→ categorias"
        string urgencia
        object localizacao "embutido"
        array fotosReferencia "embutido"
        string situacao
        date dataCadastro
        date atualizadaEm
        date deletadoEm "Exclusão lógica"
    }
    RESERVAS {
        ObjectId _id PK
        ObjectId doacaoId FK "→ doacoes"
        ObjectId receptorId FK "→ usuarios"
        string situacao
        date criadaEm
        date atualizadaEm
        date confirmadaEm
        date entregueEm
        date encerradaEm
        ObjectId conversaId FK "→ conversas"
    }
    COMBINACOES {
        ObjectId _id PK
        ObjectId doacaoId FK "→ doacoes"
        ObjectId solicitacaoId FK "→ solicitacoes"
        string situacao
        date dataGeracao
    }
    CONVERSAS {
        ObjectId _id PK
        array participantes FK "→ usuarios (autor e interessado)"
        ObjectId autorId FK "→ usuarios, dono do item"
        ObjectId interessadoId FK "→ usuarios"
        ObjectId doacaoId FK "→ doacoes"
        ObjectId solicitacaoId FK "→ solicitacoes"
        date dataInicio
        date atualizadaEm
        object ultimaMensagem "embutido"
        array agendamentos "embutido, #19"
    }
    MENSAGENS {
        ObjectId _id PK
        ObjectId conversaId FK "→ conversas"
        ObjectId remetenteId FK "→ usuarios"
        string tipo
        string conteudo
        date enviadaEm
        bool lida
    }
    NOTIFICACOES {
        ObjectId _id PK
        ObjectId usuarioId FK "→ usuarios"
        string tipo
        string mensagem
        string link
        date dataHora
        bool lida
    }
    AVALIACOES {
        ObjectId _id PK
        ObjectId doacaoId FK "→ doacoes"
        ObjectId avaliadorId FK "→ usuarios"
        ObjectId avaliadoId FK "→ usuarios"
        int nota
        string comentario
        date data
    }
    TOKENS_REVOGADOS {
        string _id PK
        date expiraEm
    }
    REDEFINICOES_SENHA {
        ObjectId _id PK
        ObjectId usuarioId FK "→ usuarios"
        string tokenHash UK
        date criadaEm
        date expiraEm
    }
    USUARIOS ||--o{ DOACOES : "doa (doadorId)"
    CATEGORIAS ||--o{ DOACOES : "classifica"
    USUARIOS |o--o{ DOACOES : "reservada para (receptorId)"
    DOACOES ||--o{ RESERVAS : "recebe pedidos"
    USUARIOS ||--o{ RESERVAS : "pede (receptorId)"
    SOLICITACOES |o--o| DOACOES : "atende (solicitacaoId)"
    USUARIOS ||--o{ SOLICITACOES : "pede (receptorId)"
    CATEGORIAS ||--o{ SOLICITACOES : "classifica"
    DOACOES ||--o{ COMBINACOES : "sugerida em"
    SOLICITACOES ||--o{ COMBINACOES : "sugerida para"
    USUARIOS }|--o{ CONVERSAS : "participa (2)"
    DOACOES |o--o{ CONVERSAS : "sobre"
    SOLICITACOES |o--o{ CONVERSAS : "sobre"
    CONVERSAS ||--o{ MENSAGENS : "contém"
    USUARIOS ||--o{ MENSAGENS : "envia"
    USUARIOS ||--o{ NOTIFICACOES : "recebe"
    DOACOES ||--o{ AVALIACOES : "avaliada em"
    USUARIOS ||--o{ AVALIACOES : "avalia / é avaliado"
    USUARIOS ||--o{ REDEFINICOES_SENHA : "pede"
```
