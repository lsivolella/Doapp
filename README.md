<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="Documentacao/images/logo-doapp-claro.svg">
    <img src="Documentacao/images/logo-doapp-escuro.svg" alt="Logo do Doapp" width="280">
  </picture>
</p>

# Doapp

O Doapp é uma plataforma web que conecta quem quer doar com quem precisa receber. **Acesse em https://doapp.onrender.com.**

O projeto está alinhado ao ODS 11 (Cidades e Comunidades Sustentáveis) e foi desenvolvido no Trabalho Interdisciplinar 2 do curso de Engenharia de Software da PUC Minas, 2º semestre de 2026.

## Sumário

- [Problema e solução](#problema-e-solução)
- [Alunos integrantes da equipe](#alunos-integrantes-da-equipe)
- [Professores responsáveis](#professores-responsáveis)
- [Materiais do projeto](#materiais-do-projeto)
- [Organização do repositório](#organização-do-repositório)
- [Gestão do projeto](#gestão-do-projeto)
- [Acesse o Doapp](#acesse-o-doapp)
- [Funcionalidades](#funcionalidades)
- [Instruções de utilização](#instruções-de-utilização)
- [Tecnologias](#tecnologias)

## Problema e solução

**Problema.** Muita gente tem roupas, móveis e utensílios parados em casa e não sabe para quem doar. Do outro lado, famílias e instituições, como bazares beneficentes e ONGs, têm dificuldade para encontrar essas doações. Nas entrevistas da fase de pesquisa, apareceram três barreiras: o transporte de itens grandes, a falta de confiança entre pessoas que não se conhecem e a falta de um lugar único para dizer o que se tem e o que se precisa.

**Solução.** No Doapp, o doador cadastra o item com foto e descrição, quem precisa informa o que falta, e o sistema sugere as combinações entre os dois. A partir daí eles conversam, combinam a retirada ou a entrega e acompanham cada etapa até o item chegar.

**Objetivo.** Tornar a doação de itens simples e confiável de ponta a ponta, inclusive para quem tem pouca familiaridade com tecnologia, sem expor nem burocratizar quem está pedindo ajuda.

## Alunos integrantes da equipe

* Ana Clara Freitas da Silva
* Arthur Augusto Silva Conceição
* Enzo Bambirra
* Lucas Sivolella
* Plínio Ângelo Ferreira
* Vinicius Ramos Sales

## Professores responsáveis

* Ramon Lacerda Marques
* Débora Line Gomes

## Materiais do projeto

| Material | Onde está |
|---|---|
| Aplicação publicada | https://doapp.onrender.com |
| Documentação do projeto | [`Documentacao/README.md`](Documentacao/README.md) e [PDF](Documentacao/Documentacao-Doapp.pdf) |
| Apresentação final (slides) | [`Divulgacao/Apresentacao`](Divulgacao/Apresentacao) |
| Vídeo de divulgação | [`Divulgacao/Video`](Divulgacao/Video) |
| Protótipo de interfaces | [Figma](https://www.figma.com/design/7N80RNJ7UMyFksLvjtEjnw/TIAW2---Desenvolvimento-Centrado-no-Usu%C3%A1rio?node-id=327-1675) |
| Personas | [`Artefatos/personas.md`](Artefatos/personas.md) |
| Proposta de valor | [`Artefatos/proposta-de-valor.md`](Artefatos/proposta-de-valor.md) |
| Requisitos | [`Artefatos/requisitos.md`](Artefatos/requisitos.md) |
| Modelo de dados | [`Artefatos/modelo-de-dados`](Artefatos/modelo-de-dados) |
| Teste de usabilidade | [`Artefatos/teste-de-usabilidade.md`](Artefatos/teste-de-usabilidade.md) |

## Organização do repositório

| Pasta | Conteúdo |
|---|---|
| [`Artefatos`](Artefatos) | Personas, proposta de valor, requisitos e demais artefatos produzidos ao longo do semestre |
| [`Codigo`](Codigo) | Código-fonte da aplicação (front-end em React e back-end em Spring Boot) |
| [`Documentacao`](Documentacao) | Documentação final do projeto (texto e PDF), imagens e modelos de ata |
| [`Divulgacao`](Divulgacao) | Apresentações e vídeo de divulgação |

## Gestão do projeto

As tarefas são acompanhadas no [quadro do projeto no GitHub](https://github.com/orgs/ICEI-PUC-Minas-PPLES-TI/projects/905), dividido nas colunas Backlog, A fazer, Em andamento, Em revisão e Concluído.

O fluxo de trabalho com Git (uma branch por tarefa e Pull Request para a `main`) está descrito no [CONTRIBUTING.md](CONTRIBUTING.md), e o padrão das mensagens de commit no [COMMITS.md](COMMITS.md).

O semestre está dividido em três sprints:

| Sprint | Período | Foco |
|---|---|---|
| Sprint 1 | 05/10 a 25/10 | Desenvolvimento |
| Sprint 2 | 26/10 a 08/11 | Desenvolvimento |
| Sprint 3 | 09/11 a 06/12 | Finalização, deploy e apresentação final |

## Acesse o Doapp

A aplicação está publicada em **https://doapp.onrender.com**.

O front-end e a API estão na [Render](https://render.com), no plano gratuito. A API "dorme" depois de 15 minutos sem acesso, então o primeiro acesso depois de um tempo parado pode levar cerca de 1 minuto.

### Contas de demonstração

O banco publicado já tem um cenário de uso montado: doações com foto, pedidos de ajuda, reservas em várias etapas e conversas. Para conhecer o Doapp sem criar uma conta, entre com uma das contas abaixo. A senha de todas é `doapp1234`.

| Conta | E-mail | O que dá para ver |
|---|---|---|
| Maria Souza | `maria@doapp.dev` | Doadora com pedidos recebidos, uma reserva confirmada e mensagens novas |
| Sophia Duarte Alves | `sophia@doapp.dev` | Gestante: reserva do berço com a linha do tempo, conversa com a Maria e sugestões do match |
| Pedro Felipe Vieira | `pedro@doapp.dev` | Doa móveis: um sofá já entregue e uma mesa reservada |
| Bazar da Paróquia São José | `bazar@doapp.dev` | Instituição que recebeu o sofá e pediu móveis |
| Lar Esperança | `lar@doapp.dev` | Instituição com pedidos urgentes |

Também dá para criar uma conta nova pelo botão "Criar conta".

## Funcionalidades

- **Conta:** cadastro de pessoa ou instituição, login, "manter conectado" e recuperação de senha por e-mail. O CEP preenche o endereço e o CNPJ da instituição é conferido na Receita Federal pela BrasilAPI, o que dá o selo de instituição verificada.
- **Doações:** o doador publica o item com fotos, categoria, condição e formas de entrega, e pode salvar um rascunho para terminar depois. Ele também edita a doação, acompanha quem se interessou e compartilha o link pelo WhatsApp.
- **Pedidos de ajuda:** quem precisa descreve o que falta, com urgência baixa, média ou alta. Os pedidos urgentes aparecem em destaque e os dados de quem pede não ficam expostos.
- **Match:** o sistema sugere as doações que combinam com os pedidos abertos de cada pessoa.
- **Busca:** por palavra (inclusive no plural e em qualquer ordem), categoria e cidade. Quando nada é encontrado, sugere a categoria mais provável.
- **Reserva e entrega:** a pessoa demonstra interesse, o doador escolhe quem vai receber e os dois acompanham cada etapa numa linha do tempo. A entrega é confirmada pela leitura de um QR code.
- **Bate-papo:** conversa em tempo real entre doador e receptor, iniciada pela doação, pelo pedido ou pela reserva.
- **Notificações:** avisos dentro do app e notificações push no celular ou no computador.
- **Uso no celular:** o layout se adapta a celular e computador, e o Doapp pode ser instalado como aplicativo (PWA).

## Instruções de utilização

### Usar a versão publicada

1. Acesse **https://doapp.onrender.com**. Se a página demorar, aguarde: a API pode estar acordando.
2. Entre com uma das [contas de demonstração](#contas-de-demonstração) ou crie a sua.
3. Para doar, toque em **Adicionar** e escolha entre doar um item ou pedir ajuda.

### Rodar na própria máquina

O jeito mais simples é com o [Docker Desktop](https://www.docker.com/products/docker-desktop/). Na pasta `Codigo`:

```bash
docker compose up --build -d
```

| Serviço | Endereço |
|---|---|
| Doapp (front-end) | http://localhost:5173 |
| API | http://localhost:8080 |

O envio de e-mails (recuperação de senha) precisa de um servidor SMTP configurado no `.env`. Sem ele, a API sobe normalmente e só não envia os e-mails. Os detalhes estão no [README do código](Codigo/README.md).

Para começar com os mesmos dados de demonstração da versão publicada, rode na raiz do repositório (precisa do Node 18 ou mais novo):

```bash
node Codigo/scripts/dados-demonstracao/criar.mjs
```

Como rodar sem Docker, as variáveis de ambiente, os testes e a lista de endpoints da API estão no [README do código](Codigo/README.md).

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | React 19, TypeScript, Vite, Tailwind CSS, Vitest e Testing Library |
| Back-end | Java 25, Spring Boot, Spring Security (JWT), WebSocket (STOMP) e Web Push |
| Banco de dados | MongoDB (MongoDB Atlas em produção) |
| Serviços externos | BrasilAPI (CEP e CNPJ) |
| Publicação | Render (front-end e API) e Docker Compose para rodar localmente |
