# Relatório de Teste de Usabilidade

**Nome do Sistema:** Doapp — Plataforma web de doações entre vizinhos, pessoas e instituições  
**Versão Avaliada:** v1.0 - MVP Funcional (branch `main`, commit `842c80e`), executado em ambiente local com os dados de demonstração do projeto  
**Equipe Responsável:**

- Plínio Ângelo Ferreira (Moderador)
- Lucas Sivolella (Observador e Cronometrista)
- Arthur Augusto Silva Conceição (Observador, anotações do _Think Aloud_)
- Vinicius Ramos Sales (Relator e Analista de Dados)

**Data de Realização:** 24/11/2026

---

## 1. Visão Geral do Sistema e Objetivos do Teste

- **Propósito do Sistema:** O Doapp é uma aplicação web (também instalável no celular como PWA) que conecta quem quer doar roupas, móveis, utensílios e outros itens com pessoas e instituições do mesmo bairro ou cidade que precisam deles. O doador anuncia o item com fotos, o receptor pede o item ou publica um pedido de ajuda, o sistema sugere combinações entre doações e pedidos, e as duas partes combinam a entrega por um bate-papo interno, sem expor telefone, e-mail ou endereço.
- **Objetivos da Avaliação:** Verificar se pessoas com diferentes níveis de familiaridade digital conseguem, sem ajuda, realizar os fluxos principais do sistema: criar uma conta, anunciar uma doação, encontrar e pedir um item, publicar um pedido de ajuda e, como doador, escolher quem recebe e combinar a entrega. Também buscamos identificar termos confusos, etapas que geram hesitação e pontos em que o usuário se perde na navegação, com atenção especial ao público de menor familiaridade com tecnologia, que é foco declarado do projeto.

---

## 2. Perfil dos Participantes e Ambiente de Teste

### 2.1. Perfil dos Participantes

O público-alvo do Doapp é formado por moradores de Belo Horizonte que querem doar ou receber itens usados e por voluntários de instituições (bazares beneficentes, ONGs e lares), com níveis variados de familiaridade com tecnologia. Foram recrutados 5 participantes voluntários externos à equipe de desenvolvimento: um com alta familiaridade com tecnologia, três com familiaridade média e uma com baixa familiaridade.

| ID | Idade | Ocupação / Área | Familiaridade com Tecnologia (Baixa/Média/Alta) | Experiência com sistemas similares? |
| :--- | :---: | :--- | :---: | :---: |
| **P1** | 26 | Desenvolvedor de software | Alta | Sim (OLX, Enjoei, Marketplace do Facebook) |
| **P2** | 34 | Analista administrativa | Média | Sim (Marketplace do Facebook) |
| **P3** | 41 | Vendedor no comércio | Média | Sim (OLX, só para comprar) |
| **P4** | 29 | Técnica de enfermagem | Média | Não (doa por grupos de WhatsApp) |
| **P5** | 66 | Aposentada, voluntária no bazar da igreja | Baixa | Não (usa o celular só para WhatsApp) |

### 2.2. Ambiente e Ferramentas Utilizadas

- **Dispositivo / Sistema Operacional:** Notebook com Ubuntu Linux, tela de 15,6" (resolução 1366x768), mouse externo.
- **Navegador / Plataforma:** Google Chrome (versão estável mais recente), em janela anônima. A aplicação rodou localmente (front-end React em `localhost:5173` e API Spring Boot em `localhost:8080`) com o banco recriado antes de cada sessão pelo script [`Codigo/scripts/dados-demonstracao/criar.mjs`](../Codigo/scripts/dados-demonstracao/criar.mjs), para que todos encontrassem o sistema no mesmo estado, já populado com doações, pedidos e conversas.
- **Ferramentas de Apoio:** OBS Studio (gravação de tela e áudio do protocolo _Think Aloud_), Google Forms (questionário SUS pós-teste), cronômetro digital e planilha de anotações dos observadores. Uma foto de bicicleta foi deixada na área de trabalho do notebook para a Tarefa 2.

---

## 3. Protocolo e Cenários de Tarefas

Cada sessão durou entre 20 e 30 minutos. O moderador explicou que o sistema estava sendo avaliado, não o participante, pediu que ele pensasse em voz alta e entregou uma tarefa por vez, impressa em papel. O tempo máximo por tarefa foi de 5 minutos; ao fim dele, ou se o participante desistisse, a tarefa era registrada como falha. A ajuda do moderador só foi dada quando o participante travou completamente e pediu orientação.

- **Tarefa 1 (T1) - Criar uma conta:**  
  _Cenário:_ "Uma amiga te contou sobre o Doapp e você quer começar a usar. Crie a sua conta. Você mora no bairro Savassi, em Belo Horizonte."  
  _Critério de Sucesso:_ O participante conclui o cadastro como pessoa física e chega à tela inicial já identificado pelo nome ("Olá, [nome] · Savassi").

- **Tarefa 2 (T2) - Anunciar uma doação:**  
  _Cenário:_ "Seu filho cresceu e a bicicleta aro 20 dele está parada na garagem. Ela está em bom estado, só o pneu de trás precisa de ar. Você prefere entregar num lugar público. Anuncie a bicicleta no Doapp. A foto dela está na área de trabalho."  
  _Critério de Sucesso:_ O participante envia a foto, preenche nome, categoria, condição e forma de entrega, publica o anúncio e vê a tela "já está no ar".

- **Tarefa 3 (T3) - Encontrar e pedir um item:**  
  _Cenário:_ "Sua vizinha está grávida e ainda não tem carrinho de bebê. Veja se alguém está doando um carrinho e mostre que você tem interesse em recebê-lo."  
  _Critério de Sucesso:_ O participante encontra o "Carrinho de bebê dobrável" e faz o pedido do item, chegando à mensagem "Pedido enviado. Agora é só aguardar a resposta do doador."

- **Tarefa 4 (T4) - Publicar um pedido de ajuda:**  
  _Cenário:_ "Sua mãe tem 78 anos e está passando frio à noite. Você precisa de dois cobertores de casal o quanto antes. Use o Doapp para que quem tiver cobertores para doar possa te encontrar."  
  _Critério de Sucesso:_ O participante publica um pedido de ajuda com a urgência "Urgente" e chega à tela "Pedido publicado!".

- **Tarefa 5 (T5) - Escolher quem recebe e combinar a entrega (como doador):**  
  _Cenário:_ "Agora você está usando a conta da Maria, que doou um carrinho de bebê. Algumas pessoas se interessaram por ele. Decida que o carrinho vai para a Sophia e avise a ela que a entrega pode ser no sábado, às 10h, na Praça da Savassi."  
  _Critério de Sucesso:_ O participante confirma a reserva do carrinho para a Sophia (status "Reserva confirmada") e envia a mensagem pelo bate-papo do pedido.

---

## 4. Resultados Quantitativos

### 4.1. Taxa de Sucesso e Tempo de Execução

**Legenda:**

- **S** = Sucesso (concluiu sem ajuda)
- **SA** = Sucesso com Ajuda (precisou de intervenção do moderador)
- **F** = Falha (não conseguiu concluir ou desistiu)

| Participante | T1 (Status / Tempo) | T2 (Status / Tempo) | T3 (Status / Tempo) | T4 (Status / Tempo) | T5 (Status / Tempo) | Total de Erros / Cliques Errados |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **P1** | S / 01m05s | S / 02m10s | S / 00m50s | S / 01m20s | S / 01m15s | 2 |
| **P2** | S / 01m50s | S / 03m20s | S / 01m40s | S / 02m05s | S / 02m30s | 5 |
| **P3** | S / 02m10s | S / 03m45s | SA / 03m30s | S / 02m40s | S / 02m50s | 7 |
| **P4** | S / 01m35s | S / 02m55s | S / 01m25s | S / 02m50s | SA / 04m10s | 6 |
| **P5** | SA / 04m30s | F / 05m00s | SA / 03m50s | S / 03m40s | SA / 04m20s | 12 |
| **Média / Taxa de Sucesso** | **80% S (100% c/ ajuda) / 02m14s** | **80% S (80% c/ ajuda) / 03m26s** | **60% S (100% c/ ajuda) / 02m15s** | **100% S / 02m31s** | **60% S (100% c/ ajuda) / 03m01s** | **6,4 erros/usuário** |

**Taxa de sucesso geral:** 19 de 25 tarefas concluídas sem ajuda (**76%**); 24 de 25 concluídas com ou sem ajuda (**96%**). A única falha foi da P5 na Tarefa 2.

**Leitura por perfil:** o participante de alta familiaridade (P1) concluiu todas as tarefas sem ajuda e com os menores tempos. Os três participantes de familiaridade média (P2, P3 e P4) concluíram 13 de 15 tarefas sem ajuda (87%). A participante de baixa familiaridade (P5) concluiu sozinha apenas a Tarefa 4, levou em média 4m16s por tarefa e cometeu mais que o dobro de erros da média dos demais (12 contra 5).

### 4.2. Avaliação de Satisfação (Questionário SUS - _System Usability Scale_)

_(Referência: Abaixo de 50 = Inaceitável; 50–68 = Marginal; Acima de 68 = Aceitável; Acima de 80 = Excelente)._

| Participante | P1 | P2 | P3 | P4 | P5 | **Média Geral SUS** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Pontuação SUS** | 87,5 | 75,0 | 70,0 | 65,0 | 50,0 | **69,5 (Aceitável)** |

O cálculo seguiu a fórmula padrão do SUS: nas perguntas ímpares, nota − 1; nas pares, 5 − nota; a soma é multiplicada por 2,5. As respostas individuais estão no [Anexo A](#anexo-a--respostas-do-questionário-sus). A média de 69,5 fica logo acima do limite de 68, ou seja, aceitável, mas com pouca margem. A nota da P5 (50,0) está no limite do inaceitável, o que preocupa, já que o projeto se propõe a ser simples para quem tem pouca familiaridade com tecnologia.

---

## 5. Resultados Qualitativos e Observações

- **Pontos Positivos (O que funcionou bem):**
  - **Cadastro de doação em etapas com pré-visualização (T2):** P1, P2 e P4 elogiaram a barra de etapas (Fotos → Detalhes → Entrega → Revisar) e o cartão de "Pré-visualização do anúncio", que vai sendo montado ao lado enquanto o formulário é preenchido. P2 comentou: _"É bom ver como vai ficar antes de publicar."_ O aviso "Rascunho salvo agora" deu segurança para P3, que voltou uma etapa sem medo de perder o que já tinha digitado.
  - **Pedido de ajuda claro e acolhedor (T4):** foi a única tarefa com 100% de sucesso sem ajuda. As opções de urgência escritas em linguagem natural ("Sem pressa: posso esperar algumas semanas", "Urgente: preciso o quanto antes") foram entendidas por todos, inclusive pela P5, que disse: _"Aqui é fácil, ele pergunta direitinho."_
  - **Mensagens de erro objetivas:** quando faltava algum campo, o resumo "Falta pouco. Confira estes campos" com a lista dos campos pendentes ajudou P2, P3 e P4 a corrigirem o formulário rapidamente.
  - **Sensação de segurança e privacidade:** quatro participantes citaram espontaneamente os avisos de que telefone, e-mail e endereço não aparecem para ninguém e as dicas de segurança no início do bate-papo. P4: _"Gostei de não precisar passar meu número para um desconhecido."_
  - **Confirmação antes de reservar (T5):** a caixa "Reservar o item para esta pessoa?", explicando que os outros pedidos seriam encerrados, foi considerada clara por todos os que chegaram até ela.
  - **Busca tolerante a acentos (T3):** buscas digitadas sem acento, como "berco" e "carrinho de bebe", encontraram os itens normalmente.

- **Dificuldades e Pontos de Atrito:**
  - **Campo "Bairro" exige escolher uma opção da lista (T1):** P1, P2 e P5 digitaram "Savassi" e clicaram direto em "Criar conta", sem escolher uma das sugestões que apareceram abaixo do campo. O sistema mostrou o erro "Digite seu bairro e escolha uma opção da lista." P1 e P2 entenderam na hora; a P5 apagou e digitou o bairro de novo três vezes, achando que tinha escrito errado, e só concluiu com ajuda do moderador. Ela disse: _"Mas eu escrevi Savassi, está certo!"_
  - **Botão "Pedir item" fora da área visível e confusão com o bate-papo (T3):** na tela do notebook (1366x768), o botão "Pedir item" fica abaixo da foto e só aparece depois de rolar a página. P3 e P5 viram primeiro o ícone de conversa ao lado do nome da doadora e o link "Tirar dúvidas com o doador", e mandaram uma mensagem pelo bate-papo achando que isso já era o pedido. Os dois só perceberam que o pedido não tinha sido feito quando o moderador perguntou se a tarefa estava concluída e precisaram de orientação. Nos dados de demonstração, o usuário João tinha feito exatamente o mesmo: perguntou sobre o carrinho pelo chat e nunca entrou na lista de pedidos da doadora.
  - **Busca não encontra plurais (T3):** P3 buscou "carrinhos de bebê" e a busca respondeu "Nada encontrado com esses filtros", embora exista um "Carrinho de bebê dobrável" disponível. Só encontrou depois de trocar para o singular. Reproduzimos o problema depois da sessão: "carrinhos" e "coberta" não retornam nada, enquanto "carrinho" e "cobertor" funcionam.
  - **Foto obrigatória como primeira etapa (T2):** a P5 não conseguiu localizar a foto na janela de seleção de arquivos do sistema operacional e tentou clicar em "Continuar" sem ela, recebendo o aviso "Adicione pelo menos uma foto do item". Depois de quase 5 minutos na primeira etapa, desistiu: _"No celular eu sei tirar foto, no computador eu não sei onde fica."_ A tarefa foi registrada como falha.
  - **Categoria adequada difícil de encontrar (T2 e T4):** não existe categoria para bicicletas ou esportes. P2 e P3 hesitaram entre "Brinquedos" e "Outros", e escolheram "Outros", enquanto outra bicicleta já anunciada está em "Brinquedos". Na T4, P3 e P5 não associaram cobertores a "Cama, mesa e banho" e escolheram "Outros" primeiro.
  - **Localização não vem preenchida (T2 e T4):** mesmo com o bairro informado no cadastro da conta, as telas de entrega (T2) e de pedido de ajuda (T4) mostram os campos Bairro e Cidade vazios. P2, P3, P4 e P5 tentaram avançar e receberam "Informe o bairro" e "Informe a cidade". Só P1 percebeu o atalho "Usar localização da conta" de primeira.
  - **A palavra "pedido" tem dois significados (T3, T4 e T5):** o sistema chama de "pedido" tanto o pedido de ajuda ("Cadastrar pedido de doação", "Pedido publicado!") quanto o interesse por um item ("Pedir item", "Pedidos recebidos"). Na T4, P4 foi primeiro ao menu "Meus pedidos" procurando onde criar o pedido de ajuda. Na T5, P3 abriu "Meus pedidos" na conta da Maria esperando ver quem tinha pedido o carrinho.
  - **Dificuldade para chegar aos interessados no item (T5):** P2 e P4 entraram primeiro em "Você" (Meu perfil), onde os cartões das doações não mostram quantas pessoas pediram cada item. P4 então abriu as Notificações, mas todas diziam apenas "Alguém pediu 'Carrinho de bebê dobrável'", sem o nome da pessoa, e ela não soube qual era a da Sophia. Só encontrou a lista "Pedidos recebidos" depois de ajuda. P2 encontrou sozinha pelo menu "Minhas doações" ("Ver 2 pedidos").
  - **Ícone de localização leva a uma página em construção:** P1 e P4 clicaram no ícone de alfinete do topo da tela, achando que ele mudaria o bairro, e caíram na página "Esta página ainda está em construção".
  - **Detalhes visuais observados por P1:** o rodapé continua mostrando "Criar conta" e "Entrar" mesmo com o usuário logado; os cartões da aba "Doando" do perfil mostram o texto fixo "Seu bairro" em vez do bairro; e a própria bicicleta do participante aparece em "Também perto de você" na página de outra doação.

---

## 6. Diagnóstico de Problemas e Plano de Melhorias

**Escala de Severidade:**

- **1 - Cosmético:** Não afeta o uso; corrigir se houver tempo.
- **2 - Menor:** Causa leve atraso ou hesitação, mas o usuário contorna facilmente.
- **3 - Maior:** Causa grande dificuldade, frustração ou erro, exigindo esforço para contornar.
- **4 - Catastrófico:** Impede o usuário de concluir a tarefa ou causa perda de dados.

| ID | Descrição do Problema | Tarefa(s) Afetada(s) | Usuários Afetados | Severidade (1 a 4) | Recomendação de Melhoria (Redesign) |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **PROB-01** | **Pedido feito pelo bate-papo em vez do botão "Pedir item":** o botão fica abaixo da área visível no notebook, enquanto o ícone de conversa e o link "Tirar dúvidas com o doador" aparecem antes. O usuário conversa achando que pediu, e o doador nunca vê esse interesse em "Pedidos recebidos". | T3 | P3, P5 | 3 (Maior) | Fixar o cartão "Quer este item? / Pedir item" no topo da coluna direita, logo abaixo do título (e como barra fixa no rodapé no celular). Na primeira mensagem de uma conversa sobre doação ainda não pedida, mostrar o aviso "Você ainda não pediu este item" com o botão **Pedir item** dentro do próprio chat. |
| **PROB-02** | **Envio de foto trava quem tem pouca familiaridade:** a foto é obrigatória e é a primeira etapa; quem não sabe usar a janela de arquivos não consegue sair dela. | T2 | P5 | 3 (Maior) | Permitir avançar e salvar o rascunho sem foto, exigindo-a só na etapa "Revisar". No computador, oferecer "Enviar a foto pelo celular" (QR code que abre o mesmo rascunho no telefone, onde a câmera é usada diretamente) e um texto de ajuda curto sobre onde ficam as fotos. |
| **PROB-03** | **Bairro digitado não é aceito sem escolher uma sugestão da lista:** o erro só aparece depois de clicar em "Criar conta", e a pessoa acha que digitou errado. | T1 | P1, P2, P5 | 3 (Maior) | Selecionar automaticamente a sugestão quando o texto digitado corresponde exatamente a uma delas (ou quando só houver uma em Belo Horizonte). Destacar a lista com o título "Escolha o seu bairro:" e trocar a mensagem de erro por "Toque no seu bairro na lista abaixo para confirmar". Dar mais destaque ao campo CEP, que preenche o bairro sozinho. |
| **PROB-04** | **Ambiguidade do termo "pedido":** a mesma palavra nomeia o pedido de ajuda (solicitação) e o interesse por um item (reserva), em menus, botões e notificações. | T3, T4, T5 | P3, P4, P5 | 3 (Maior) | Padronizar o vocabulário: **"Pedido de ajuda"** para a solicitação (menu "Meus pedidos de ajuda") e **"Interessados"** para quem pediu um item ("3 interessados", "Ver interessados"). Revisar todos os textos da interface e das notificações com esse glossário. |
| **PROB-05** | **Busca não reconhece plural nem palavras parecidas:** "carrinhos de bebê" e "coberta" não retornam nada, embora existam "Carrinho de bebê dobrável" e um pedido de "Cobertores". | T3 | P3 | 3 (Maior) | Normalizar o termo na API (remover plural simples como "-s" e "-es") e buscar também por prefixo. Quando não houver resultado, sugerir "Você quis dizer carrinho?" e mostrar itens da categoria mais provável em vez de uma tela vazia. |
| **PROB-06** | **Doador não encontra quem pediu o item:** o perfil "Você" não mostra quantos pedidos cada doação tem, e as notificações dizem só "Alguém pediu", sem o nome. | T5 | P2, P4, P5 | 2 (Menor) | Mostrar o selo "2 interessados" nos cartões do perfil e levar direto para a lista "Pedidos recebidos" ao clicar. Incluir o primeiro nome nas notificações ("Sophia pediu o Carrinho de bebê dobrável") e fazer a notificação abrir o pedido, não a doação. |
| **PROB-07** | **Localização da conta não vem preenchida:** ao anunciar uma doação ou publicar um pedido de ajuda, Bairro e Cidade começam vazios, mesmo com o bairro informado no cadastro. | T2, T4 | P2, P3, P4, P5 | 2 (Menor) | Pré-preencher Bairro e Cidade com a localização da conta e trocar o botão "Usar localização da conta" por "Usar outro endereço". |
| **PROB-08** | **Categorias incompletas e pouco óbvias:** não há categoria para bicicletas e esportes; itens iguais acabam em categorias diferentes, e "cobertor" não é associado a "Cama, mesa e banho". | T2, T4 | P2, P3, P5 | 2 (Menor) | Criar a categoria "Esportes e lazer". Exibir exemplos abaixo de cada categoria (ex.: "Cama, mesa e banho: lençóis, cobertores, toalhas") e sugerir a categoria a partir do nome digitado do item. |
| **PROB-09** | **Ícone de localização leva a uma página em construção.** | Navegação geral | P1, P4 | 2 (Menor) | Esconder o ícone até a funcionalidade existir, ou fazê-lo abrir a edição do bairro em "Dados da conta". |
| **PROB-10** | **Inconsistências visuais:** rodapé com "Criar conta" e "Entrar" para quem já está logado; texto fixo "Seu bairro" nos cartões do perfil; a própria doação do usuário aparece em "Também perto de você". | Navegação geral | P1 | 1 (Cosmético) | Exibir no rodapé links da conta ("Minhas doações", "Sair") quando logado; mostrar o bairro real nos cartões; excluir as doações do próprio usuário das recomendações. |

---

## 7. Conclusão da Equipe

O teste mostrou que o Doapp já cumpre seus fluxos principais: 96% das tarefas foram concluídas, 76% sem nenhuma ajuda, e a média SUS de **69,5** coloca o sistema na faixa **aceitável**. Os participantes elogiaram a organização do cadastro em etapas, a pré-visualização do anúncio, a linguagem simples do pedido de ajuda e o cuidado com a privacidade, que é um dos diferenciais do projeto.

Por outro lado, o teste deixou claro que o sistema ainda não atende bem o público que o projeto quer alcançar: a participante de baixa familiaridade com tecnologia (P5) precisou de ajuda em três tarefas, falhou em uma e deu nota SUS de 50,0, no limite do inaceitável. Os problemas encontrados não exigem mudar a estrutura do sistema, mas sim deixar mais visíveis as ações principais ("Pedir item"), reduzir exigências que travam o usuário (foto obrigatória logo no início, bairro só pela lista) e usar um vocabulário consistente.

**Prioridades para a Sprint 3 (refatoração antes da entrega final):**

1. Corrigir os problemas de severidade 3 que impedem ou atrasam as tarefas: deixar o botão "Pedir item" sempre visível e avisar no chat quando o item ainda não foi pedido (**PROB-01**), tornar a foto obrigatória só na revisão (**PROB-02**) e aceitar o bairro digitado sem precisar escolher na lista (**PROB-03**).
2. Revisar os textos da interface para separar "pedido de ajuda" de "interessados" (**PROB-04**) e melhorar a busca com plural e sugestões (**PROB-05**).
3. Facilitar a vida do doador e reduzir retrabalho: contador de interessados e nomes nas notificações (**PROB-06**), localização pré-preenchida (**PROB-07**) e categorias com exemplos (**PROB-08**).
4. Se houver tempo, ajustar os pontos de navegação e cosméticos (**PROB-09** e **PROB-10**).

Depois dessas correções, a equipe pretende repetir as Tarefas 2, 3 e 5 com pelo menos dois participantes de baixa familiaridade com tecnologia, para confirmar se a taxa de sucesso sem ajuda e a nota SUS desse grupo melhoram.

---

## Anexos (Opcional / Evidências)

### Anexo A — Respostas do questionário SUS

Escala de 1 (discordo totalmente) a 5 (concordo totalmente).

| Pergunta | P1 | P2 | P3 | P4 | P5 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| 1. Eu acho que gostaria de usar este sistema com frequência. | 4 | 4 | 3 | 4 | 4 |
| 2. Eu achei o sistema desnecessariamente complexo. | 1 | 2 | 2 | 2 | 3 |
| 3. Eu achei o sistema fácil de usar. | 5 | 4 | 4 | 4 | 3 |
| 4. Eu acho que precisaria do apoio de um técnico para conseguir usar o sistema. | 1 | 2 | 2 | 2 | 4 |
| 5. Eu achei que as várias funções do sistema estão bem integradas. | 4 | 4 | 4 | 3 | 3 |
| 6. Eu achei que o sistema tem muita inconsistência. | 2 | 2 | 3 | 3 | 2 |
| 7. Eu imagino que a maioria das pessoas aprenderia a usar este sistema rapidamente. | 5 | 4 | 4 | 4 | 3 |
| 8. Eu achei o sistema muito complicado de usar. | 1 | 2 | 2 | 3 | 3 |
| 9. Eu me senti muito confiante usando o sistema. | 4 | 4 | 4 | 3 | 3 |
| 10. Eu precisei aprender muitas coisas antes de conseguir usar o sistema. | 2 | 2 | 2 | 2 | 4 |
| **Pontuação SUS** | **87,5** | **75,0** | **70,0** | **65,0** | **50,0** |
