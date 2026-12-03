# Documentação do projeto Doapp

**Pontifícia Universidade Católica de Minas Gerais**
Instituto de Ciências Exatas e Informática · Curso de Engenharia de Software
Trabalho Interdisciplinar: Desenvolvimento Centrado no Usuário · 2º semestre de 2026

**Autores:** Ana Clara Freitas da Silva, Arthur Augusto Silva Conceição, Enzo Bambirra, Lucas Sivolella, Plínio Ângelo Ferreira e Vinicius Ramos Sales.

**Professores:** Ramon Lacerda Marques e Débora Line Gomes.

**Aplicação publicada:** https://doapp.onrender.com

Belo Horizonte, 2026.

## RESUMO

O Doapp é uma aplicação web que conecta pessoas e instituições que têm itens para doar com pessoas e instituições que precisam desses itens, em Belo Horizonte. O trabalho partiu de um problema observado nas entrevistas com moradores da cidade: as doações de roupas, móveis e utensílios dependem de canais informais, como o boca a boca, os grupos de WhatsApp e as igrejas do bairro, e esbarram no transporte de itens grandes e na falta de confiança entre desconhecidos. O objetivo foi desenvolver uma plataforma que permita cadastrar doações e pedidos de ajuda com poucos passos, sugerir combinações entre eles e acompanhar cada doação até a entrega, sem expor os dados de quem recebe. O projeto seguiu o processo de Design Thinking para o entendimento do problema, com matriz de certezas, suposições e dúvidas, mapa de stakeholders, entrevistas qualitativas, personas e wireframes, e o framework Scrum, em três sprints, para o desenvolvimento. A solução usa React no front-end, Spring Boot na API e MongoDB como banco de dados, e foi publicada na plataforma Render. Foram implementados o cadastro de doações com fotos, o pedido de ajuda com nível de urgência, a sugestão automática de doações compatíveis, a busca com filtros, o bate-papo em tempo real, a reserva com confirmação de entrega por código QR, as notificações no aplicativo e no celular e a verificação de instituições pelo CNPJ. A conferência dos requisitos mostrou que 11 dos 15 requisitos funcionais foram atendidos, um foi atendido em parte e três ficaram fora do escopo entregue: mensagens de áudio, agendamento estruturado da entrega e avaliação entre usuários. O plano de testes executou dez casos funcionais e três não funcionais, todos com o resultado esperado, e as suítes automatizadas somaram 904 testes sem falhas. O teste de usabilidade com cinco participantes registrou 96% de tarefas concluídas e nota média de 69,5 na escala SUS, e os problemas encontrados foram corrigidos antes da entrega final.

**Palavras-chave:** doação; economia circular; design centrado no usuário; aplicação web; ODS 11.

## ABSTRACT

Doapp is a web application that connects people and institutions with items to donate to people and institutions that need them, in Belo Horizonte, Brazil. The work started from a problem observed in interviews with local residents: donations of clothes, furniture and household goods depend on informal channels, such as word of mouth, WhatsApp groups and neighborhood churches, and run into the transport of large items and the lack of trust between strangers. The goal was to develop a platform to register donations and requests for help in few steps, suggest matches between them and follow each donation until delivery, without exposing the data of the recipient. The project followed the Design Thinking process to understand the problem, with a certainties, assumptions and doubts matrix, a stakeholder map, qualitative interviews, personas and wireframes, and the Scrum framework, in three sprints, for development. The solution uses React on the front end, Spring Boot on the API and MongoDB as the database, and was deployed on the Render platform. The team implemented donation registration with photos, requests for help with an urgency level, automatic suggestion of compatible donations, search with filters, real-time chat, reservation with delivery confirmation by QR code, in-app and mobile notifications, and verification of institutions by their tax number (CNPJ). The requirements review showed that 11 of the 15 functional requirements were met, one was partially met and three were left out of the delivered scope: audio messages, structured scheduling of the delivery and user ratings. The test plan ran ten functional and three non-functional test cases, all with the expected result, and the automated test suites added up to 904 tests without failures. The usability test with five participants recorded 96% of tasks completed and an average score of 69.5 on the SUS scale, and the problems found were fixed before the final delivery.

**Keywords:** donation; circular economy; user-centered design; web application; SDG 11.

## SUMÁRIO

1. [INTRODUÇÃO](#1-introdução)
2. [DESCOBERTA DO PRODUTO](#2-descoberta-do-produto)
3. [PROJETO DO PRODUTO](#3-projeto-do-produto)
4. [METODOLOGIA](#4-metodologia)
5. [SOLUÇÃO IMPLEMENTADA](#5-solução-implementada)
6. [TESTES](#6-testes)
7. [CONSIDERAÇÕES FINAIS](#7-considerações-finais)
- [REFERÊNCIAS](#referências)
- [APÊNDICE A – Respostas das entrevistas qualitativas](#apêndice-a--respostas-das-entrevistas-qualitativas)
- [APÊNDICE B – Respostas do questionário SUS](#apêndice-b--respostas-do-questionário-sus)
- [APÊNDICE C – Protótipo de alta fidelidade](#apêndice-c--protótipo-de-alta-fidelidade)
- [APÊNDICE D – Diagramas ampliados](#apêndice-d--diagramas-ampliados)

## 1 INTRODUÇÃO

Este documento registra o processo de concepção, desenvolvimento e teste do Doapp. A apresentação segue as orientações da Biblioteca da PUC Minas para trabalhos acadêmicos, baseadas na NBR 14724 (Pontifícia Universidade Católica de Minas Gerais, 2025). Esta seção apresenta o problema tratado, os objetivos do projeto, a justificativa e o público-alvo.

### 1.1 Problema

Muitas pessoas guardam em casa roupas, móveis, brinquedos e utensílios em bom estado que não usam mais e não sabem para quem doar. Do outro lado, famílias em situação de vulnerabilidade e instituições como bazares beneficentes, ONGs e lares têm dificuldade para encontrar essas doações no momento em que precisam delas.

As entrevistas qualitativas feitas pela equipe (Apêndice A) mostraram como essa troca acontece hoje. Nenhum dos três entrevistados conhecia um canal do bairro para pedir ou oferecer doações. As doações seguem para a igreja mais próxima ou para brechós, ou passam de mão em mão entre conhecidos, e a notícia de que alguém precisa de algo chega pelo boca a boca, pelo WhatsApp e pelo Instagram. Três barreiras apareceram nas falas:

a) o transporte: uma entrevistada disse que desiste de doar itens grandes quando não há quem os retire e quando o horário de atendimento da instituição é restrito;

b) a confiança: os entrevistados confiam em instituições conhecidas e com trabalho divulgado, e querem entender "de onde o item vai sair e para onde vai";

c) a falta de um lugar único para dizer o que se tem e o que se precisa.

O problema, portanto, é a ausência de um meio simples e confiável para aproximar a oferta e a demanda de itens usados em uma mesma cidade, que funcione também para quem tem pouca familiaridade com tecnologia e que não exponha quem está pedindo ajuda.

### 1.2 Objetivos

#### 1.2.1 Objetivo geral

Desenvolver uma aplicação web responsiva que conecte doadores e receptores de itens em Belo Horizonte e acompanhe cada doação desde o anúncio até a entrega, com um fluxo de uso simples e sem expor os dados de quem recebe.

#### 1.2.2 Objetivos específicos

Os objetivos específicos foram definidos a partir do fluxo de uso do doador e do receptor, desenhado nos wireframes e nos fluxos de tela (seção 3.5):

a) permitir que o doador anuncie um item em um assistente de quatro etapas (fotos, detalhes, entrega e revisão), com rascunho salvo automaticamente, para que o anúncio possa ser concluído em mais de uma sessão;

b) permitir que o receptor publique um pedido de ajuda informando apenas o que precisa, a categoria, a urgência e o bairro, sem enviar documentos ou comprovantes;

c) sugerir automaticamente ao receptor as doações disponíveis da mesma categoria e da mesma cidade do seu pedido, e avisá-lo por notificação no aplicativo e no celular quando surgir uma doação compatível;

d) oferecer busca por palavra, categoria, cidade e urgência, tolerante a acentos e plurais;

e) permitir que doador e receptor conversem por um bate-papo interno, em tempo real, sem trocar telefone, e-mail ou endereço;

f) controlar a situação de cada doação (disponível, reservada e entregue), permitindo que o doador escolha um entre vários interessados e que a entrega seja confirmada por um código apresentado pelo receptor;

g) conferir o CNPJ das instituições na base pública da Receita Federal e exibir um selo de instituição verificada;

h) avaliar a usabilidade da aplicação com usuários externos à equipe e corrigir os problemas encontrados antes da entrega final.

### 1.3 Justificativa

A justificativa do projeto se apoia em quatro pontos.

O primeiro é a disposição dos brasileiros para doar. A Pesquisa Doação Brasil 2022 apontou que 84% dos brasileiros com mais de 18 anos e renda familiar acima de um salário mínimo fizeram ao menos um tipo de doação em 2022, seja de dinheiro, de bens ou de tempo, contra 66% em 2020. A mesma pesquisa indicou que o Instagram é a rede social que mais influencia a decisão de doar, que o WhatsApp é o canal que capta os valores mais altos e que 93% dos não doadores afirmam que poderiam passar a doar (Instituto para o Desenvolvimento do Investimento Social, 2023). Esses dados confirmam o que apareceu nas entrevistas: a vontade de doar existe, mas circula por canais informais e dispersos.

O segundo é a necessidade de quem recebe. Segundo a Síntese de Indicadores Sociais do IBGE, divulgada pela Secretaria de Comunicação Social da Presidência da República, 23,1% da população brasileira, ou 48,9 milhões de pessoas, vivia abaixo da linha da pobreza em 2024, e 3,5%, ou 7,4 milhões de pessoas, estava em extrema pobreza (Brasil, 2025). Para essas famílias, um berço, um sofá ou roupas de frio doados representam um gasto a menos em itens essenciais.

O terceiro é o impacto ambiental do descarte. O Brasil gerou mais de 81 milhões de toneladas de resíduos sólidos em 2024, cerca de um quilo por habitante por dia (Associação Brasileira de Resíduos e Meio Ambiente, 2025). Prolongar o uso de móveis, roupas e utensílios por meio da doação reduz o volume enviado aos aterros e se alinha ao Objetivo de Desenvolvimento Sustentável 11, que tem como meta 11.6 reduzir o impacto ambiental negativo per capita das cidades, com atenção à gestão de resíduos municipais (Nações Unidas Brasil, [20--]).

O quarto é o perfil de acesso à internet do público. A pesquisa TIC Domicílios 2024 mostrou que 60% dos usuários de internet no Brasil acessam a rede exclusivamente pelo celular e que, dos 29 milhões de brasileiros que não usam a internet, 48,2% têm mais de 60 anos (Butcher, 2024). Por isso o Doapp foi projetado primeiro para a tela do celular, pode ser instalado como aplicativo e usa textos curtos e etapas guiadas, atendendo também a pessoas como a persona Aparecida, de 63 anos, que usa o celular basicamente para o WhatsApp.

### 1.4 Público-alvo

O Doapp atende três grupos de usuários em Belo Horizonte:

a) doadores pessoa física, que têm itens em bom estado parados em casa e querem dar a eles um destino útil sem gastar tempo, como as personas Gabriela e Pedro;

b) receptores pessoa física, como famílias que estão recomeçando a vida e gestantes que montam o enxoval do bebê, que precisam ser atendidos sem burocracia e sem exposição, como a persona Sophia;

c) instituições, como bazares beneficentes, ONGs, lares e igrejas, que recebem doações, às vezes também doam, e precisam de credibilidade junto aos doadores, como a persona Aparecida.

Esses grupos têm níveis variados de familiaridade com tecnologia. O teste de usabilidade (seção 6.4) incluiu participantes de alta, média e baixa familiaridade, de 26 a 66 anos.

## 2 DESCOBERTA DO PRODUTO

A descoberta do produto seguiu o processo de Design Thinking, que parte da compreensão das pessoas afetadas pelo problema antes de propor uma solução (Brown, 2010). Esta seção reúne os artefatos das etapas de entendimento e de definição.

### 2.1 Etapa de entendimento

#### 2.1.1 Matriz CSD

A matriz de certezas, suposições e dúvidas (Figura 1) organizou o que a equipe já sabia sobre doações, o que supunha e o que ainda precisava investigar. Entre as certezas estavam a importância da localização para a entrega e a necessidade de uma interface acessível. Entre as suposições, que a confiança aumentaria com perfis verificados e que o transporte seria um dos principais obstáculos. As dúvidas, como a confiança em doar para desconhecidos e o que fazer quando o doador desiste ou o receptor não aparece, orientaram o roteiro das entrevistas.

**Figura 1 – Matriz CSD**

![Matriz CSD](images/matriz-csd.png)

*Fonte: elaborado pelos autores (2026).*

#### 2.1.2 Mapa de stakeholders

O mapa de stakeholders (Figura 2) classificou as pessoas envolvidas em três níveis. As pessoas fundamentais são o doador individual, o receptor individual, a instituição doadora e a instituição receptora. As pessoas importantes são os voluntários, as empresas e a equipe de desenvolvimento. As pessoas influenciadoras são ONGs, igrejas, órgãos públicos, assistentes sociais, especialistas em proteção de dados (LGPD) e investidores.

**Figura 2 – Mapa de stakeholders**

![Mapa de stakeholders](images/mapa-de-stakeholders.png)

*Fonte: elaborado pelos autores (2026).*

#### 2.1.3 Entrevistas qualitativas

A equipe entrevistou três moradores de Belo Horizonte com experiências diferentes de doação: Davi Griebeler, que costuma doar para a igreja e para brechós; Luiza Sivolella, que doa roupas na igreja mais próxima e já procurou na internet serviços de retirada para doar móveis; e Zelina Prado, que recolhe doações entre amigos e parentes e as repassa diretamente a pessoas que precisam. O roteiro teve onze perguntas, agrupadas em três blocos: a experiência atual com doações, as barreiras e a confiança, e o uso de uma plataforma. As respostas estão no Apêndice A.

#### 2.1.4 Highlights de pesquisa

Os principais achados das entrevistas foram consolidados nos highlights de pesquisa (Figura 3). Os participantes valorizam a conveniência, como a de "deixar na igreja da esquina", e o tamanho do item define o canal: roupas vão para a igreja, móveis exigem procurar quem faça a retirada. A ausência de retirada e os horários restritos fazem as pessoas desistirem de doar. Para confiar em um aplicativo, os entrevistados querem prova social e rastreabilidade, ou seja, entender de onde o item sai e para onde vai.

**Figura 3 – Highlights de pesquisa**

![Highlights de pesquisa](images/highlights-de-pesquisa.png)

*Fonte: elaborado pelos autores (2026).*

### 2.2 Etapa de definição

#### 2.2.1 Personas

A partir das entrevistas, a equipe criou quatro personas, que representam perfis típicos de usuários e servem de referência para as decisões de projeto (Cooper, 1999). As Figuras 4 a 7 apresentam os mapas de cada uma.

a) Aparecida Souza Lima, 63 anos, voluntária que coordena o bazar beneficente da igreja do bairro. É receptora institucional, tem pouca familiaridade com aplicativos e prefere áudio a mensagens longas (Figura 4);

b) Gabriela Tido Silva, 32 anos, analista de marketing com rotina corrida. É doadora, quer se desfazer de itens rapidamente e precisa de uma solução para itens pesados (Figura 5);

c) Pedro Felipe Vieira, 27 anos, arquiteto que restaura móveis. É doador de itens grandes, valoriza boas fotos e descrição do estado de conservação, e quer combinar dia e horário da retirada diretamente com quem recebe (Figura 6);

d) Sophia Duarte Alves, 20 anos, gestante e costureira freelance. É receptora, precisa de itens para o bebê antes do parto e não quer ser exposta nem passar por burocracia (Figura 7).

**Figura 4 – Persona Aparecida Souza Lima**

![Persona Aparecida Souza Lima](images/persona-aparecida.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 5 – Persona Gabriela Tido Silva**

![Persona Gabriela Tido Silva](images/persona-gabriela.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 6 – Persona Pedro Felipe Vieira**

![Persona Pedro Felipe Vieira](images/persona-pedro.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 7 – Persona Sophia Duarte Alves**

![Persona Sophia Duarte Alves](images/persona-sophia.jpg)

*Fonte: elaborado pelos autores (2026).*

## 3 PROJETO DO PRODUTO

Esta seção transforma os achados da descoberta em histórias de usuário, proposta de valor, requisitos, restrições e projeto de interface.

### 3.1 Histórias de usuário

As histórias de usuário do Quadro 1 foram escritas a partir dos objetivos e das necessidades registrados nos mapas das personas. Cada história indica o requisito que a atende.

**Quadro 1 – Histórias de usuário**

| ID | Eu como... | Quero... | Para... | Requisito |
|---|---|---|---|---|
| US01 | Aparecida | avisar rápido quando o bazar precisa de um item específico | que as prateleiras não fiquem vazias | RF02, RF15 |
| US02 | Aparecida | saber quando alguém vai trazer uma doação | organizar o espaço e o horário de recebimento | RF07, RF11 |
| US03 | Aparecida | mandar áudio em vez de digitar | resolver tudo sem depender de alguém para mexer no celular | RF08 |
| US04 | Gabriela | anunciar um item que não uso mais em poucos minutos | dar a ele um destino útil sem perder tempo | RF01 |
| US05 | Gabriela | identificar instituições confiáveis | doar sem precisar pesquisar por horas | RF03, RF12 |
| US06 | Gabriela | contar com retirada em casa para itens pesados | não desistir de doar móveis | RF10 |
| US07 | Gabriela | acompanhar o caminho da doação até a entrega | ter certeza de que ela chegou a alguém | RF11 |
| US08 | Pedro | publicar boas fotos e o estado de conservação do móvel | que quem receber saiba o que vai buscar | RF01 |
| US09 | Pedro | combinar dia, horário e local da retirada com quem recebe | planejar o transporte sem burocracia | RF07, RF09 |
| US10 | Pedro | receber sugestões de itens compatíveis com o que procuro | encontrar o que preciso perto de mim | RF04, RF06 |
| US11 | Sophia | ser avisada quando surgir um item de bebê na minha região | conseguir o enxoval antes do parto | RF04, RF05 |
| US12 | Sophia | pedir ajuda sem comprovar minha situação | não me sentir constrangida | RF02, RF13, RNF08 |
| US13 | Sophia | que meus dados não fiquem expostos | me sentir segura ao pedir ajuda | RNF03 |
| US14 | Doador ou receptor | avaliar a outra pessoa depois da doação | ajudar a comunidade a confiar nos usuários | RF14 |

*Fonte: elaborado pelos autores (2026).*

### 3.2 Proposta de valor

A proposta de valor (Quadro 2) relaciona as tarefas e as dores de cada segmento com o que o Doapp oferece.

**Quadro 2 – Proposta de valor**

| Segmento | Tarefas | Dores | Como o Doapp ajuda |
|---|---|---|---|
| Doadores | Desfazer-se de itens sem uso; encontrar um receptor de confiança; resolver a logística de itens grandes; ajudar sem burocracia | Desconfiança sobre o destino da doação; não saber quem precisa; falta de transporte; cadastros complicados | Cadastro rápido com foto, descrição e categoria; sugestão de receptores compatíveis; selo para instituições verificadas; acompanhamento da situação até a entrega; escolha da forma de entrega |
| Receptores | Conseguir itens essenciais com rapidez; avisar quando precisa de algo; organizar o recebimento | Vergonha de expor a necessidade; exigência de comprovações; pouca familiaridade com ferramentas digitais | Pedido com poucos campos obrigatórios e sem comprovantes; dados protegidos, sem exposição pública; aviso quando surge uma doação compatível; conversa direta com o doador pelo aplicativo |

*Fonte: elaborado pelos autores (2026).*

### 3.3 Requisitos

#### 3.3.1 Requisitos funcionais

O Quadro 3 lista os requisitos funcionais definidos no início do projeto. A situação de cada um ao final do desenvolvimento está na seção 5.5.

**Quadro 3 – Requisitos funcionais**

| ID | Descrição |
|---|---|
| RF01 | O doador deve poder cadastrar uma doação com foto, descrição e categoria |
| RF02 | O receptor deve poder cadastrar uma solicitação com poucos campos obrigatórios |
| RF03 | Instituições devem poder se cadastrar como receptores verificados |
| RF04 | O sistema deve sugerir automaticamente combinações (match) entre doações e solicitações |
| RF05 | O receptor deve ser notificado quando surgir uma doação compatível |
| RF06 | O usuário deve poder filtrar doações por categoria, localização e urgência |
| RF07 | Doador e receptor devem poder conversar diretamente pela plataforma |
| RF08 | O contato entre doador e receptor deve permitir mensagens de áudio, além de texto |
| RF09 | Doador e receptor devem poder agendar data e horário da retirada ou entrega |
| RF10 | O sistema deve oferecer a opção de retirada em domicílio para itens de grande porte |
| RF11 | O status da doação deve ficar visível (disponível, reservada, entregue) |
| RF12 | Instituições parceiras confiáveis devem exibir um selo de verificação |
| RF13 | O sistema não deve exigir comprovações excessivas do receptor |
| RF14 | Doadores e receptores devem poder se avaliar após a doação |
| RF15 | Necessidades urgentes devem aparecer em destaque |

*Fonte: elaborado pelos autores (2026).*

#### 3.3.2 Requisitos não funcionais

**Quadro 4 – Requisitos não funcionais**

| ID | Descrição |
|---|---|
| RNF01 | A aplicação deve ser responsiva, funcionando em celular e computador |
| RNF02 | A interface deve ser simples, com poucos cliques, adequada a usuários com pouca familiaridade com tecnologia |
| RNF03 | Os dados dos receptores não devem ser expostos publicamente |
| RNF04 | O sistema deve estar disponível 24 horas por dia, 7 dias por semana |
| RNF05 | O front-end deve ser desenvolvido em React e o back-end em Spring Boot |
| RNF06 | O código deve ser publicado em repositório público no GitHub |
| RNF07 | Busca, match e notificação devem responder em até 3 segundos |
| RNF08 | A comunicação da plataforma deve ter tom acolhedor e sem julgamento |

*Fonte: elaborado pelos autores (2026).*

### 3.4 Restrições do projeto

As restrições do Quadro 5 limitaram as decisões técnicas e o escopo entregue.

**Quadro 5 – Restrições do projeto**

| ID | Restrição | Efeito no projeto |
|---|---|---|
| RE01 | Prazo de um semestre letivo, com três sprints de desenvolvimento entre 05/10 e 06/12/2026 | Priorização do fluxo principal (anunciar, pedir, combinar, reservar e entregar); áudio, agendamento estruturado e avaliação ficaram fora do escopo (seção 5.5) |
| RE02 | Tecnologias definidas pela disciplina: React no front-end e Spring Boot no back-end (RNF05) | Arquitetura cliente-servidor com uma SPA React e uma API REST em Java |
| RE03 | Custo zero de infraestrutura e de serviços | Publicação no plano gratuito da Render, banco no plano gratuito do MongoDB Atlas e serviços externos sem chave paga (BrasilAPI, Nominatim, Photon e OpenStreetMap). No plano gratuito a API hiberna após 15 minutos sem acesso, e o primeiro acesso depois disso leva cerca de 1 minuto |
| RE04 | Proteção dos dados de quem recebe (RNF03), em linha com a LGPD | Endereço, telefone e e-mail nunca são exibidos; a localização é mostrada só por bairro e cidade; o contato acontece apenas pelo bate-papo interno |
| RE05 | Equipe de seis estudantes em tempo parcial, com o repositório como meio de integração | Uma branch por tarefa, revisão por Pull Request e testes automatizados para evitar regressões |

*Fonte: elaborado pelos autores (2026).*

### 3.5 Projeto de interface

#### 3.5.1 Wireframes

Os wireframes de baixa fidelidade foram feitos no Figma, no formato de tela de celular, antes do desenvolvimento. A Figura 8 mostra a tela inicial, com a busca, as abas Explorar, Pedidos e Doações, os itens vistos recentemente, as categorias e as listas de doações e instituições. A Figura 9 mostra a lista de conversas, a conversa sobre um item, o perfil com as abas Doando, Doei e Recebi, e a tela da conta. A Figura 10 mostra as dicas de segurança, a escolha entre cadastrar um item ou um pedido, o resultado da busca e o início do cadastro de um item. A Figura 11 mostra o detalhe de uma doação e o detalhe de um pedido.

**Figura 8 – Wireframe da tela inicial**

![Wireframe da tela inicial](images/wireframe-inicio.png)

*Fonte: elaborado pelos autores (2026).*

**Figura 9 – Wireframes de conversas, conversa, perfil e conta**

![Wireframes de conversas, conversa, perfil e conta](images/wireframe-conversas-perfil-conta.png)

*Fonte: elaborado pelos autores (2026).*

**Figura 10 – Wireframes de dicas de segurança, adicionar, busca e cadastro de item**

![Wireframes de dicas de segurança, adicionar, busca e cadastro de item](images/wireframe-dicas-adicionar-busca-cadastro.png)

*Fonte: elaborado pelos autores (2026).*

**Figura 11 – Wireframes do detalhe da doação e do detalhe do pedido**

![Wireframes do detalhe da doação e do detalhe do pedido](images/wireframe-detalhes.png)

*Fonte: elaborado pelos autores (2026).*

#### 3.5.2 Fluxo de uso

Os fluxos de uso (user flows) ligam as telas na ordem em que cada tarefa principal é feita. Foram desenhados três fluxos:

a) cadastrar um pedido de doação e encontrar uma doação (Figura 12): da tela inicial, o receptor escolhe "Quero cadastrar um pedido para doação", informa o título e a imagem de referência, vê as doações encontradas e conversa com o doador; também pode chegar à conversa a partir do detalhe de uma doação vista na tela inicial;

b) cadastrar um item para doação (Figura 13): da tela inicial, o doador escolhe "Quero cadastrar um item disponível para doação", informa o título e as fotos e chega ao detalhe do anúncio publicado;

c) encontrar um pedido de doação para oferecer um item (Figura 14): da tela inicial, o doador abre um pedido e oferece o item pelo bate-papo.

Esses fluxos orientaram a ordem das etapas na aplicação. Na versão implementada, o cadastro de item ganhou as etapas de detalhes, entrega e revisão, e a reserva ganhou uma linha do tempo que acompanha o pedido até a entrega (seção 5.3).

**Figura 12 – Fluxo de uso: cadastrar pedido de doação e encontrar doação**

![Fluxo de uso: cadastrar pedido de doação e encontrar doação](images/userflow-pedido.png)

*Fonte: elaborado pelos autores (2026).*

**Figura 13 – Fluxo de uso: cadastrar item para doação**

![Fluxo de uso: cadastrar item para doação](images/userflow-item.png)

*Fonte: elaborado pelos autores (2026).*

**Figura 14 – Fluxo de uso: encontrar pedido de doação para oferecer item**

![Fluxo de uso: encontrar pedido de doação para oferecer item](images/userflow-oferecer.png)

*Fonte: elaborado pelos autores (2026).*

#### 3.5.3 Protótipo interativo

Os wireframes e os fluxos de baixa fidelidade estão no Figma, no arquivo "TIAW2 - Desenvolvimento Centrado no Usuário" (https://www.figma.com/design/7N80RNJ7UMyFksLvjtEjnw?node-id=376-2). Depois deles, a equipe fez o protótipo de alta fidelidade, também no Figma, com a identidade visual, os componentes e os estados de vazio e de erro da versão final, em 32 telas de celular e 29 de computador (https://www.figma.com/design/iN78eIxHHY7erffq67O2tw). O [Apêndice C](#apêndice-c--protótipo-de-alta-fidelidade) mostra as principais telas desse protótipo, e o Quadro 17 descreve os elementos de interação de cada uma, com a tela correspondente da versão final e o que mudou na implementação. As telas da versão final estão na seção 5.3 e nos casos de teste da seção 6.2.

## 4 METODOLOGIA

Esta seção descreve as ferramentas usadas e a forma como a equipe organizou o trabalho.

### 4.1 Ferramentas

**Quadro 6 – Ferramentas utilizadas**

| Finalidade | Ferramenta |
|---|---|
| Repositório de código, revisão e integração | GitHub, com Pull Requests para a branch `main` |
| Gestão das tarefas | Quadro do projeto no GitHub (GitHub Projects) |
| Wireframes e fluxos de uso | Figma |
| Front-end | React 19, TypeScript, Vite, Tailwind CSS e React Router |
| Back-end | Java 25, Spring Boot 4, Spring Security, Spring Data MongoDB e Maven Wrapper |
| Banco de dados | MongoDB (MongoDB Atlas em produção) |
| Ambiente local | Docker Compose, com MongoDB, API e front-end |
| Testes automatizados | JUnit, Mockito e Testcontainers no back-end; Vitest e Testing Library no front-end |
| Publicação | Render |
| Teste de usabilidade | OBS Studio (gravação das sessões) e Google Forms (questionário SUS) |

*Fonte: elaborado pelos autores (2026).*

### 4.2 Gerenciamento do projeto

A equipe adotou o Scrum, com o trabalho dividido em sprints de duração fixa e revisão ao fim de cada uma (Schwaber; Sutherland, 2020). A etapa de descoberta, com a matriz CSD, as entrevistas, as personas e os wireframes, aconteceu antes do desenvolvimento. O desenvolvimento foi dividido em três sprints (Quadro 7).

**Quadro 7 – Sprints do projeto**

| Sprint | Período | Foco |
|---|---|---|
| Sprint 1 | 05/10 a 25/10/2026 | Base técnica, autenticação, conta, categorias, cadastro de doações e de pedidos |
| Sprint 2 | 26/10 a 08/11/2026 | Reserva e situação da doação, match, bate-papo, busca, perfil e notificações |
| Sprint 3 | 09/11 a 06/12/2026 | Verificação de CNPJ, CEP, compartilhamento, código QR na entrega, PWA e push, bate-papo em tempo real, publicação, teste de usabilidade, correções e documentação final |

*Fonte: elaborado pelos autores (2026).*

Cada tarefa foi registrada como uma issue no quadro do projeto, com as colunas Backlog, A fazer, Em andamento, Em revisão e Concluído. O fluxo de trabalho, descrito no arquivo `CONTRIBUTING.md` do repositório, usa uma branch por tarefa, com o nome no padrão `<tipo>/<número-da-issue>-<descrição>`, e integra o código à `main` somente por Pull Request revisado por outro integrante. As mensagens de commit seguem o padrão Conventional Commits, descrito no arquivo `COMMITS.md`. Entre 27/08 e 03/12/2026, o repositório registrou 505 commits e 40 Pull Requests integrados à `main`.

Todos os integrantes atuaram na descoberta e no desenvolvimento. As principais responsabilidades de implementação foram: Enzo Bambirra na base técnica, nas categorias, no bate-papo e na identidade visual; Ana Clara Freitas da Silva na autenticação; Arthur Augusto Silva Conceição na conta e no cadastro de instituições; Lucas Sivolella no cadastro de doações e na reserva; Plínio Ângelo Ferreira no cadastro de pedidos de ajuda; e Vinicius Ramos Sales na busca. No teste de usabilidade, Plínio Ângelo Ferreira foi o moderador, Lucas Sivolella e Arthur Augusto Silva Conceição foram observadores, e Vinicius Ramos Sales foi o relator e analista dos dados.

## 5 SOLUÇÃO IMPLEMENTADA

Esta seção apresenta a arquitetura, o modelo de dados, as funcionalidades e os serviços usados pelo Doapp, e confere cada requisito com o que foi implementado. A aplicação está publicada em https://doapp.onrender.com, e o código-fonte está no repositório https://github.com/ICEI-PUC-Minas-PPLES-TI/plf-es-2026-2-ti2-7600100-doapp.

### 5.1 Arquitetura da solução

O Doapp segue a arquitetura cliente-servidor, em três camadas (Figura 15).

**Figura 15 – Arquitetura da solução**

![Arquitetura da solução](images/arquitetura.png)

*Fonte: elaborado pelos autores (2026). Versão ampliada no Apêndice D (Figura 55).*

O cliente é uma aplicação de página única (SPA) escrita em React com TypeScript (React, c2026). O código fica organizado em páginas ligadas às rotas, componentes reutilizáveis e módulos por funcionalidade (por exemplo, cadastro de doação, reserva e bate-papo). Toda chamada à API passa por um único módulo de serviço, que envia o token de acesso e transforma os erros da API em mensagens para o usuário. A aplicação também é um Progressive Web App (PWA): tem manifesto e service worker, pode ser instalada na tela inicial do celular e recebe notificações push.

A API foi desenvolvida em Java 25 com Spring Boot 4 (Broadcom, c2026) e é organizada em pacotes com responsabilidades separadas:

a) `controller`: endpoints REST que recebem as requisições e validam os dados de entrada;

b) `service`: regras de negócio, como o prazo de 30 dias da doação, a reserva, a geração das sugestões, a busca e a verificação de CNPJ;

c) `repository`: acesso ao MongoDB com Spring Data;

d) `model` e `dto`: documentos do banco e objetos de entrada e saída da API;

e) `config` e `exception`: segurança, tempo real, propriedades e o formato único das respostas de erro.

A autenticação usa tokens JWT assinados (Jones; Bradley; Sakimura, 2015), com sessão sem estado no servidor. O logout e a troca de senha invalidam os tokens já emitidos. A API também limita as tentativas de login, de cadastro e de confirmação do código de entrega, respondendo com o status 429 quando o limite é atingido. O bate-papo em tempo real usa WebSocket com o protocolo STOMP: o servidor envia cada mensagem nova à fila do destinatário, e o cliente mantém uma consulta periódica como alternativa quando a conexão cai. As notificações no celular usam Web Push com chaves VAPID, com o conteúdo cifrado conforme as especificações do IETF (Thomson, 2017; Thomson; Beverloo, 2017).

Os dados ficam no MongoDB (MongoDB, c2026). As fotos das doações e dos pedidos são guardadas no próprio banco com o GridFS, para que não se percam quando o servidor reinicia sem disco permanente. Dois processos agendados rodam na API: um marca como expiradas, todo dia às 3h, as doações cujo prazo terminou, e outro tenta de novo, de hora em hora, a consulta dos CNPJs que ficaram pendentes.

O front-end e a API estão publicados na Render (Render, c2026) e o banco no MongoDB Atlas. Para desenvolvimento, o repositório inclui um arquivo do Docker Compose que sobe o banco, a API e o front-end, e um script que cria dados de demonstração.

### 5.2 Modelo de dados

O modelo de dados usa coleções do MongoDB. Dados pequenos e sempre lidos junto com o documento principal ficam embutidos, como a localização, as fotos e a última mensagem da conversa. Dados compartilhados ou que crescem sem limite ficam em coleções próprias, ligadas por referência, como as reservas, as mensagens e as notificações. O Quadro 8 resume as coleções implementadas.

**Quadro 8 – Coleções do banco de dados**

| Coleção | Conteúdo |
|---|---|
| `usuarios` | Conta de pessoa física ou instituição: nome, e-mail (único), telefone, bairro, cidade e UF, hash da senha, versão da sessão e, para instituições, tipo, responsável, CNPJ e situação da verificação |
| `categorias` | As 15 categorias de itens (por exemplo, Roupas, Móveis, Bebê e gestante e Esportes e lazer) |
| `doacoes` | Título, descrição, fotos, categoria, tags, condição, formas de entrega, validade (para alimentos), bairro e cidade, situação, datas de publicação e de expiração e reserva escolhida |
| `solicitacoes` | Pedidos de ajuda: título, descrição, categoria, urgência, bairro e cidade, foto de referência e situação |
| `reservas` | Cada interesse de uma pessoa por uma doação, com situação própria, código de entrega e forma de confirmação da entrega |
| `combinacoes` | Pares sugeridos entre doação e pedido, com índice único para não repetir a sugestão |
| `conversas` e `mensagens` | Conversa sobre um item entre o autor e o interessado, e as mensagens de texto com a marcação de leitura |
| `notificacoes` | Avisos de sugestão e de mudança de situação, com título, texto, link e miniatura |
| `inscricoesPush` | Aparelhos inscritos para receber notificações push |
| `tokens_revogados` e `redefinicoes_senha` | Tokens encerrados pelo logout e pedidos de nova senha, apagados automaticamente pelo prazo de validade |
| `fotos.files` e `fotos.chunks` | Arquivos das fotos, guardados com o GridFS |

*Fonte: elaborado pelos autores (2026).*

A Figura 16 mostra o diagrama do modelo de dados na versão final, conferida com o código ao fim da Sprint 3. A coleção `avaliacoes` aparece com borda tracejada porque foi modelada, mas ficou fora do escopo entregue (seção 5.5). Exclusões de contas, doações e pedidos são lógicas: o documento recebe a data de exclusão e deixa de aparecer nas consultas públicas, o que preserva o histórico de reservas e conversas de outras pessoas e permite reativar o item.

**Figura 16 – Diagrama do modelo de dados**

![Diagrama do modelo de dados](images/modelo-de-dados.png)

*Fonte: elaborado pelos autores (2026). Versão ampliada no Apêndice D (Figura 56).*

### 5.3 Funcionalidades

As funcionalidades estão descritas na ordem do fluxo de uso: entrar no Doapp, anunciar ou pedir, encontrar, conversar, reservar e entregar. As telas de cada etapa que também fazem parte do plano de testes estão na seção 6.2.

#### 5.3.1 Conta e acesso

Qualquer pessoa pode navegar pelas doações e pedidos sem conta. Para anunciar, pedir ou conversar, é preciso criar uma conta como pessoa física ou instituição. O cadastro pede nome, e-mail, telefone, senha e bairro; o CEP é opcional e preenche bairro, cidade e UF. Instituições informam também o responsável, o tipo (recebe, faz ou recebe e faz doações) e, opcionalmente, o CNPJ, que é conferido na Receita Federal pela BrasilAPI. A tela de entrada (Figura 17) tem a opção "Manter conectado" e o link "Esqueci minha senha", que envia por e-mail um link válido por 30 minutos e de uso único. Na tela "Dados da conta" (Figura 18), a pessoa altera seus dados e a senha, liga os avisos no celular e pode excluir a conta.

- **Instruções de acesso:** no cabeçalho, toque em "Criar conta grátis" ou em "Entrar". Depois de entrar, abra "Menu" e "Dados da conta".

**Figura 17 – Tela de entrada**

![Tela de entrada](images/f-entrar.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 18 – Tela de dados da conta**

![Tela de dados da conta](images/f-conta.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 5.3.2 Página inicial

Para o visitante, a página inicial apresenta a proposta do Doapp, os pedidos recentes, as doações disponíveis e os passos de uso (Figura 19). Para quem entrou, mostra a saudação com o bairro da conta, atalhos por categoria, os botões "Doar um item" e "Pedir ajuda", os pedidos recentes com os urgentes primeiro e as doações disponíveis (Figura 46, na seção 6.2). No computador, a navegação fica no cabeçalho; no celular, em uma barra fixa na parte de baixo da tela (Figura 47).

**Figura 19 – Página inicial para visitantes**

![Página inicial para visitantes](images/f-inicio-visitante.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 5.3.3 Anunciar uma doação

A tela "Adicionar" (Figura 20) oferece duas opções: doar um item ou pedir ajuda. O cadastro da doação é um assistente de quatro etapas:

a) fotos: até 10 fotos em JPG, PNG ou WEBP de até 5 MB, com a escolha da foto de capa;

b) detalhes: nome do item, categoria (sugerida a partir do nome digitado), condição, descrição, tags e, para alimentos, a validade ou a marcação de não perecível;

c) entrega: CEP, bairro e cidade, já preenchidos com os dados da conta, um mapa aproximado do bairro e as formas de entrega (a combinar, retirada no local, ponto de encontro ou posso entregar);

d) revisão: prévia do anúncio e publicação.

O rascunho é salvo a cada etapa, e sair do cadastro pergunta se o rascunho deve ser mantido ou descartado. Depois de publicada, a doação fica disponível por 30 dias (Figuras 29 e 30).

- **Instruções de acesso:** toque em "Adicionar" e depois em "Cadastrar item".

**Figura 20 – Tela Adicionar**

![Tela Adicionar](images/f-adicionar.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 5.3.4 Pedir ajuda

O pedido de ajuda tem três etapas: o que a pessoa precisa (título obrigatório, descrição e foto de referência opcionais), a categoria, a urgência e o local, e a revisão (Figuras 31 e 32). A urgência é escolhida entre "Sem pressa", "Em breve" e "Urgente", e os pedidos urgentes aparecem primeiro na página inicial e nas sugestões. O pedido nunca mostra o nome, o telefone ou o e-mail de quem pediu.

- **Instruções de acesso:** toque em "Adicionar" e depois em "Cadastrar pedido de ajuda".

#### 5.3.5 Busca

A busca do cabeçalho procura cada palavra no título, na descrição e nas tags, em qualquer ordem, sem diferenciar acentos e maiúsculas e reconhecendo o plural: "carrinhos de bebe" encontra "Carrinho de bebê". A página de resultados permite filtrar por categoria, cidade e urgência do pedido (Figuras 35 e 36). Quando nada é encontrado, a busca sugere a categoria mais provável do termo.

- **Instruções de acesso:** digite no campo "Buscar doações e pedidos" do cabeçalho e use o painel "Filtros".

#### 5.3.6 Sugestões e notificações

Quando uma doação é publicada ou um pedido é criado ou editado, a API grava as combinações entre doações disponíveis e pedidos abertos da mesma categoria e da mesma cidade, entre pessoas diferentes. Quem fez o pedido recebe uma notificação e vê as sugestões na tela "Sugestões para você", com os pedidos urgentes primeiro (Figuras 33 e 34). Aceitar uma sugestão registra o interesse pelo item; recusar faz com que ela não volte a aparecer. A central de notificações também avisa sobre cada mudança de situação da reserva, e os mesmos avisos chegam ao celular quando a pessoa liga as notificações push.

- **Instruções de acesso:** toque no sino do cabeçalho, ou abra "Menu" e "Sugestões para você".

#### 5.3.7 Bate-papo

Cada conversa é sobre um item, uma doação ou um pedido, e envolve duas pessoas. Ela pode ser iniciada pelo detalhe da doação ("Tirar dúvidas com o doador"), pelo detalhe do pedido ("Oferecer ajuda") ou pela reserva. Toda conversa começa com dicas de segurança, mostra só o primeiro nome da outra pessoa e entrega as mensagens em tempo real, com a indicação "Vista" quando a outra pessoa lê (Figuras 37 e 38). Se a pessoa conversa sobre uma doação sem ter demonstrado interesse, um aviso lembra que conversar não reserva o item.

- **Instruções de acesso:** toque em "Bate-papo" na navegação.

#### 5.3.8 Reserva e entrega

No detalhe da doação, o receptor toca em "Quero este item". O doador vê a lista de interessados com o primeiro nome de cada um e escolhe para quem reservar; os outros pedidos são encerrados e avisados (Figuras 39 a 41). A doação passa a mostrar "Status: Reservada" (Figura 42). O receptor vê um código de 6 números e um código QR; na entrega, o doador lê o QR com a câmera do celular, ou digita os números, e confirma a entrega (Figuras 43 a 45). A entrega também pode ser confirmada pelo receptor, no botão "Já recebi o item". A reserva pode ser desfeita pelo doador ou cancelada pelo receptor, e então a doação volta a ficar disponível. Doações sem reserva expiram depois de 30 dias.

- **Instruções de acesso:** abra uma doação e toque em "Quero este item". O doador acompanha os interessados em "Minhas doações".

#### 5.3.9 Perfil, minhas doações e itens excluídos

A tela "Minhas doações" separa as doações nas abas No ar, Em andamento, Concluídas e Rascunhos, com o número de interessados e um menu para ver, editar, cancelar ou excluir cada uma (Figura 21). O perfil mostra contadores e as abas Doando, Doados, Pedindo e Recebidos (Figura 22). Doações e pedidos excluídos podem ser reativados em "Menu" e "Itens excluídos".

**Figura 21 – Tela Minhas doações**

![Tela Minhas doações](images/f-minhas-doacoes.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 22 – Tela de perfil**

![Tela de perfil](images/f-perfil.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 5.3.10 Segurança, compartilhamento e instalação

A página "Dicas de segurança" (Figura 23) orienta a combinar a entrega em lugar público, a não passar endereço completo nem dados bancários e a desconfiar de quem pedir dinheiro. O botão "Compartilhar", presente nas doações e nos pedidos, usa o compartilhamento do celular ou oferece o envio pelo WhatsApp; o link gera uma prévia com título e foto, sem o nome de quem doa ou pede. Na tela da conta, a seção "Avisos no celular" liga as notificações push e oferece a instalação do Doapp na tela inicial.

**Figura 23 – Página de dicas de segurança**

![Página de dicas de segurança](images/f-dicas-seguranca.jpg)

*Fonte: elaborado pelos autores (2026).*

### 5.4 Módulos e serviços externos

**Quadro 9 – Módulos e serviços externos**

| Finalidade | Módulo ou serviço | Uso no Doapp |
|---|---|---|
| Interface | React, React Router, Tailwind CSS, Lucide | Telas, rotas, estilos e ícones |
| Mapas | Leaflet e OpenStreetMap | Mapa aproximado do bairro na etapa de entrega |
| Localização | Nominatim | Bairro e cidade a partir da localização atual e posição do bairro no mapa |
| Sugestão de bairros | Photon | Lista de bairros enquanto a pessoa digita no cadastro |
| CEP e CNPJ | BrasilAPI | Preenchimento de bairro e cidade pelo CEP e verificação do CNPJ na Receita Federal |
| Tempo real | STOMP sobre WebSocket | Entrega imediata das mensagens do bate-papo |
| Código de entrega | Biblioteca qrcode | Geração do código QR mostrado ao receptor |
| API | Spring Boot, Spring Security, Spring Data MongoDB | Endpoints REST, autenticação por JWT e acesso ao banco |
| Hospedagem | Render e MongoDB Atlas | Publicação do front-end, da API e do banco |

*Fonte: elaborado pelos autores (2026).*

Os serviços de mapa e localização são gratuitos e mantidos pela comunidade do OpenStreetMap (Nominatim, c2026; Komoot, c2026; Leaflet, c2026). A BrasilAPI é gratuita e não exige chave de acesso (BrasilAPI, c2026). Quando um desses serviços está fora do ar, o cadastro continua funcionando, e os campos podem ser preenchidos manualmente.

### 5.5 Conferência dos requisitos

Os requisitos foram conferidos com o código da branch `main` em 03/12/2026 e com a execução dos casos de teste da seção 6. O Quadro 10 registra a situação de cada requisito funcional, e o Quadro 11, a de cada requisito não funcional.

**Quadro 10 – Situação dos requisitos funcionais**

| ID | Situação | Como foi atendido ou justificativa | Teste |
|---|---|---|---|
| RF01 | Atendido | Assistente de cadastro com 1 a 10 fotos, descrição obrigatória e categoria | CT03 |
| RF02 | Atendido | O pedido exige apenas título, categoria, urgência, bairro e cidade; descrição e foto são opcionais | CT04 |
| RF03 | Atendido | Cadastro de instituição com tipo, responsável e CNPJ conferido na Receita Federal | CT02 |
| RF04 | Atendido | Combinação automática por categoria e cidade ao publicar doações e ao criar ou editar pedidos | CT05 |
| RF05 | Atendido | Notificação no aplicativo e push no celular para quem fez o pedido | CT05 |
| RF06 | Atendido | Filtros por categoria, cidade e urgência, combinados com a busca por palavra. A urgência vale para os pedidos, já que as doações não têm urgência | CT06 |
| RF07 | Atendido | Bate-papo em tempo real iniciado pela doação, pelo pedido ou pela reserva | CT07 |
| RF08 | Fora do escopo | As mensagens são somente de texto. A gravação, o armazenamento e a reprodução de áudio exigiriam armazenamento de arquivos de áudio e regras de privacidade próprias, e o recurso não foi priorizado nas três sprints. A comunicação por texto atende ao fluxo de combinar a entrega | – |
| RF09 | Fora do escopo | Não há agenda com data e horário. A data, o horário e o local da entrega são combinados por mensagem no bate-papo, e a tela da reserva orienta "Combinem dia, hora e local pelo bate-papo". O campo de agendamentos previsto na primeira versão do modelo de dados não foi implementado | – |
| RF10 | Parcialmente atendido | O doador escolhe entre a combinar, retirada no local (a pessoa busca no bairro do doador), ponto de encontro e posso entregar (o doador leva até a pessoa). Não há tratamento específico para itens de grande porte nem serviço de coleta, que dependeria de parceria com transportadores | CT03 |
| RF11 | Atendido | Situações disponível, reservada, entregue, expirada e cancelada, visíveis no detalhe da doação, nas listas e na linha do tempo da reserva | CT08, CT09 |
| RF12 | Atendido | Selo "Instituição verificada" para instituições com CNPJ ativo, exibido no detalhe da doação e nos cartões | CT02 |
| RF13 | Atendido | Nenhum documento é exigido de pessoa física; o CNPJ é opcional para instituições e não impede o cadastro | CT01, CT04 |
| RF14 | Fora do escopo | A avaliação entre usuários exigiria regras contra avaliações abusivas e moderação. A coleção de avaliações foi modelada, mas não foi implementada no prazo | – |
| RF15 | Atendido | Selo "Urgente" e ordenação dos pedidos urgentes primeiro na página inicial e nas sugestões | CT10 |

*Fonte: elaborado pelos autores (2026).*

**Quadro 11 – Situação dos requisitos não funcionais**

| ID | Situação | Como foi atendido ou justificativa | Teste |
|---|---|---|---|
| RNF01 | Atendido | Layout adaptado ao celular e ao computador, com barra de navegação inferior abaixo de 1024 px | NF01 |
| RNF02 | Atendido | Assistentes em etapas, preenchimento por CEP e pela conta, mensagens de erro junto ao campo. Teste de usabilidade com 96% de tarefas concluídas e SUS 69,5, faixa aceitável | Seção 6.4 |
| RNF03 | Atendido | As respostas públicas não trazem identificador, telefone, e-mail ou endereço de quem pede; o doador vê só o primeiro nome do interessado; a localização é exibida por bairro e cidade | NF02 |
| RNF04 | Parcialmente atendido | A aplicação fica publicada e acessível em tempo integral, mas o plano gratuito da Render hiberna a API após 15 minutos sem acesso, e o primeiro acesso depois disso leva cerca de 1 minuto (restrição RE03) | NF03 |
| RNF05 | Atendido | Front-end em React 19 e back-end em Spring Boot 4 | – |
| RNF06 | Atendido | Código publicado no GitHub, na organização ICEI-PUC-Minas-PPLES-TI | – |
| RNF07 | Atendido | Busca, sugestões e notificações responderam em menos de 15 ms no ambiente local e em menos de 300 ms na versão publicada já ativa | NF03 |
| RNF08 | Atendido | Textos acolhedores e sem julgamento, como "Escolha o que for mais verdadeiro para você" na urgência do pedido e "Que bom que deu certo! Aproveite." na entrega | CT04, CT09 |

*Fonte: elaborado pelos autores (2026).*

Em resumo, dos 15 requisitos funcionais, 11 foram atendidos, 1 foi atendido em parte (RF10) e 3 ficaram fora do escopo entregue (RF08, RF09 e RF14). Dos 8 requisitos não funcionais, 7 foram atendidos e 1 foi atendido em parte (RNF04). Os itens fora do escopo estão listados como trabalhos futuros na seção 7.

## 6 TESTES

Esta seção apresenta o plano de testes, a execução de cada caso com as evidências, os resultados dos testes automatizados e o teste de usabilidade.

### 6.1 Plano de testes

O plano combina três tipos de verificação:

a) casos de teste funcionais e não funcionais, executados na interface e na API, cada um ligado a um ou mais requisitos;

b) testes automatizados do código, executados a cada alteração: testes de unidade e de controladores no back-end, testes de integração com um MongoDB real em contêiner e testes de componentes e páginas no front-end;

c) teste de usabilidade com usuários externos à equipe.

Os casos de teste foram executados em 03/12/2026, no ambiente local: API Spring Boot na porta 8080 com MongoDB 8.0, front-end na porta 5173 e navegador Google Chrome, em janela de 1366 × 860 pixels para o computador e de 390 × 844 pixels para o celular. Antes da execução, o banco foi preenchido com os dados de demonstração do projeto (`Codigo/scripts/dados-demonstracao/criar.mjs`), que criam sete contas, doze doações, seis pedidos de ajuda, reservas e conversas. A senha de todas as contas de demonstração é `doapp1234`. O Quadro 12 resume os casos de teste e o resultado de cada um.

**Quadro 12 – Resumo dos casos de teste**

| ID | Tipo | Requisito | Cenário | Resultado |
|---|---|---|---|---|
| CT01 | Funcional | RF13 | Criar conta de pessoa física com poucos dados | Aprovado |
| CT02 | Funcional | RF03, RF12 | Criar conta de instituição com CNPJ e exibir o selo de verificada | Aprovado |
| CT03 | Funcional | RF01, RF10 | Revisar e publicar uma doação com foto, descrição, categoria e formas de entrega | Aprovado |
| CT04 | Funcional | RF02, RF13 | Publicar um pedido de ajuda urgente sem comprovantes | Aprovado |
| CT05 | Funcional | RF04, RF05 | Receber sugestões e notificações de uma doação compatível | Aprovado |
| CT06 | Funcional | RF06 | Buscar por palavra no plural e sem acento e filtrar por categoria, cidade e urgência | Aprovado |
| CT07 | Funcional | RF07 | Trocar mensagens em tempo real pelo bate-papo | Aprovado |
| CT08 | Funcional | RF11 | Escolher um interessado e reservar a doação | Aprovado |
| CT09 | Funcional | RF11 | Confirmar a entrega pelo código do receptor | Aprovado |
| CT10 | Funcional | RF15 | Exibir os pedidos urgentes em destaque na página inicial | Aprovado |
| NF01 | Não funcional | RNF01 | Usar a aplicação no celular e no computador | Aprovado |
| NF02 | Não funcional | RNF03 | Consultar um pedido sem login e conferir que os dados de quem pediu não aparecem | Aprovado |
| NF03 | Não funcional | RNF07, RNF04 | Medir o tempo de resposta da busca, do match e das notificações | Aprovado |

*Fonte: elaborado pelos autores (2026).*

### 6.2 Execução dos casos de teste

#### 6.2.1 CT01 – Cadastro de pessoa física

- **Requisito:** RF13.
- **Pré-condições:** aplicação em execução; e-mail ainda não cadastrado.
- **Passos:** abrir "Criar conta"; manter "Pessoa física"; informar nome (Carla Mendes), e-mail, telefone e senha; digitar o CEP 30140-071; tocar em "Criar conta".
- **Resultado esperado:** o CEP preenche o bairro (Boa Viagem, Belo Horizonte - MG); a conta é criada sem pedir documento; a pessoa entra direto e vê a saudação com o próprio nome e bairro.
- **Resultado obtido:** conforme o esperado (Figuras 24 e 25).

**Figura 24 – CT01: formulário de cadastro preenchido**

![CT01: formulário de cadastro preenchido](images/ct01-formulario.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 25 – CT01: página inicial depois do cadastro**

![CT01: página inicial depois do cadastro](images/ct01-inicio.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.2 CT02 – Cadastro de instituição verificada

- **Requisitos:** RF03 e RF12.
- **Pré-condições:** acesso à BrasilAPI; um CNPJ ativo, usado apenas para o teste.
- **Passos:** abrir "Criar conta"; escolher "Instituição"; informar o nome (Casa de Acolhida Santa Luzia), o responsável e o CNPJ; aguardar a consulta; completar e-mail, telefone, senha e CEP; criar a conta. Em seguida, publicar uma doação com essa conta e abrir a doação com outra conta.
- **Resultado esperado:** o campo CNPJ mostra a razão social e avisa que a instituição vai ganhar o selo; a tela da conta mostra "Instituição verificada"; a doação mostra a instituição em "Quem doa" com o selo "Instituição verificada".
- **Resultado obtido:** conforme o esperado (Figuras 26 a 28).

**Figura 26 – CT02: cadastro de instituição com o CNPJ conferido**

![CT02: cadastro de instituição com o CNPJ conferido](images/ct02-cadastro-cnpj.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 27 – CT02: conta da instituição verificada**

![CT02: conta da instituição verificada](images/ct02-conta-verificada.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 28 – CT02: selo de instituição verificada na doação**

![CT02: selo de instituição verificada na doação](images/ct02-selo-doacao.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.3 CT03 – Publicação de doação

- **Requisitos:** RF01 e RF10.
- **Pré-condições:** conta da Gabriela (`gabriela@doapp.dev`); rascunho com foto, título, descrição, categoria Eletrodomésticos, condição e as formas de entrega "Ponto de encontro" e "A combinar".
- **Passos:** abrir o rascunho na etapa "Revisar"; conferir a prévia; tocar em "Publicar".
- **Resultado esperado:** a revisão mostra todos os dados preenchidos; a publicação leva à confirmação "já está no ar", com o prazo de 30 dias (até 02/01/2027) e os próximos passos.
- **Resultado obtido:** conforme o esperado (Figuras 29 e 30).

**Figura 29 – CT03: revisão da doação antes de publicar**

![CT03: revisão da doação antes de publicar](images/ct03-revisao.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 30 – CT03: confirmação da doação publicada**

![CT03: confirmação da doação publicada](images/ct03-publicada.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.4 CT04 – Pedido de ajuda urgente

- **Requisitos:** RF02 e RF13.
- **Pré-condições:** conta da Sophia (`sophia@doapp.dev`).
- **Passos:** abrir "Cadastrar pedido de ajuda"; informar o título "Banheira para bebê" e uma descrição curta; escolher a categoria "Bebê e gestante" e a urgência "Urgente"; manter o bairro da conta; revisar e publicar.
- **Resultado esperado:** o bairro e a cidade vêm preenchidos com os da conta; nenhum documento é pedido; a pré-visualização mostra o selo "Urgente"; a publicação leva à tela "Pedido publicado!".
- **Resultado obtido:** conforme o esperado (Figuras 31 e 32).

**Figura 31 – CT04: categoria e urgência do pedido**

![CT04: categoria e urgência do pedido](images/ct04-categoria-urgencia.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 32 – CT04: pedido de ajuda publicado**

![CT04: pedido de ajuda publicado](images/ct04-publicado.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.5 CT05 – Sugestão e notificação de doação compatível

- **Requisitos:** RF04 e RF05.
- **Pré-condições:** a Sophia tem dois pedidos abertos na categoria "Bebê e gestante" em Belo Horizonte ("Enxoval para o meu bebê" e "Banheira para bebê").
- **Passos:** com a conta do Pedro, publicar a doação "Carrinho de bebê de passeio" na mesma categoria e cidade; com a conta da Sophia, abrir "Sugestões para você" e a central de notificações.
- **Resultado esperado:** a doação aparece como sugestão para os dois pedidos, com o selo "Urgente"; a Sophia recebe as notificações "Uma doação combina com seu pedido".
- **Resultado obtido:** conforme o esperado (Figuras 33 e 34).

**Figura 33 – CT05: sugestões para os pedidos da receptora**

![CT05: sugestões para os pedidos da receptora](images/ct05-sugestoes.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 34 – CT05: notificações de doação compatível**

![CT05: notificações de doação compatível](images/ct05-notificacoes.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.6 CT06 – Busca e filtros

- **Requisito:** RF06.
- **Pré-condições:** dados de demonstração carregados; visitante sem login.
- **Passos:** buscar "carrinhos de bebe", no plural e sem acento; depois, limpar a busca e filtrar pela categoria "Roupas", pela cidade "Belo Horizonte" e pela urgência "Urgente".
- **Resultado esperado:** a busca por palavra encontra a doação "Carrinho de bebê de passeio" e o pedido "Enxoval para o meu bebê"; os filtros mostram somente o pedido urgente de roupas.
- **Resultado obtido:** conforme o esperado (Figuras 35 e 36).

**Figura 35 – CT06: busca por palavra no plural e sem acento**

![CT06: busca por palavra no plural e sem acento](images/ct06-busca-texto.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 36 – CT06: busca com filtros de categoria, cidade e urgência**

![CT06: busca com filtros de categoria, cidade e urgência](images/ct06-busca-filtros.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.7 CT07 – Bate-papo em tempo real

- **Requisito:** RF07.
- **Pré-condições:** conversa entre a Maria (doadora) e a Sophia (receptora) sobre o berço reservado, com a combinação da entrega já registrada ("na praça da Savassi, perto da padaria, às 10h").
- **Passos:** abrir a conversa nas contas das duas pessoas, ao mesmo tempo; com a conta da Maria, enviar "Sophia, já separei o berço e o colchão. Até sábado!".
- **Resultado esperado:** a mensagem aparece para a Sophia sem recarregar a página; a conversa mostra as dicas de segurança e apenas o primeiro nome da outra pessoa, sem telefone ou e-mail.
- **Resultado obtido:** conforme o esperado. A mensagem chegou à lista de conversas da Sophia, com o aviso de mensagem não lida, sem recarregar a página (Figuras 37 e 38).

**Figura 37 – CT07: conversa vista pela doadora**

![CT07: conversa vista pela doadora](images/ct07-conversa-doadora.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 38 – CT07: mensagem recebida em tempo real pela receptora**

![CT07: mensagem recebida em tempo real pela receptora](images/ct07-conversa-receptora.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.8 CT08 – Reserva da doação

- **Requisito:** RF11.
- **Pré-condições:** a Sophia demonstrou interesse no "Carrinho de bebê dobrável", da Maria.
- **Passos:** com a conta da Maria, abrir a doação e a lista de interessados; abrir o pedido da Sophia; tocar em "Confirmar reserva" e confirmar; com um visitante, abrir a doação.
- **Resultado esperado:** a lista mostra o primeiro nome da interessada; a confirmação explica que os outros interessados serão avisados; a reserva passa a "Reserva confirmada" na linha do tempo; para os demais, a doação mostra "Status: Reservada" e "Este item foi reservado para outra pessoa".
- **Resultado obtido:** conforme o esperado (Figuras 39 a 42).

**Figura 39 – CT08: lista de interessados vista pela doadora**

![CT08: lista de interessados vista pela doadora](images/ct08-interessados.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 40 – CT08: confirmação da reserva**

![CT08: confirmação da reserva](images/ct08-confirmacao.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 41 – CT08: reserva confirmada na linha do tempo**

![CT08: reserva confirmada na linha do tempo](images/ct08-reserva-confirmada.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 42 – CT08: situação "Reservada" para os demais usuários**

![CT08: situação Reservada para os demais usuários](images/ct08-status-reservada.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.9 CT09 – Entrega com código

- **Requisito:** RF11.
- **Pré-condições:** reserva do carrinho confirmada para a Sophia (CT08).
- **Passos:** com a conta da Sophia, abrir a reserva; com a conta da Maria, abrir o link do código QR, que traz o código preenchido, e tocar em "Confirmar entrega".
- **Resultado esperado:** a receptora vê o código QR e os 6 números; a entrega é registrada, a linha do tempo termina em "Entregue em mãos" e a doação passa a "Entregue"; a receptora é avisada com "Que bom que deu certo! Aproveite.".
- **Resultado obtido:** conforme o esperado (Figuras 43 a 45 e Figura 34).

**Figura 43 – CT09: código de entrega mostrado à receptora**

![CT09: código de entrega mostrado à receptora](images/ct09-codigo-receptor.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 44 – CT09: doadora confirma a entrega com o código**

![CT09: doadora confirma a entrega com o código](images/ct09-entrega-codigo.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 45 – CT09: doação entregue**

![CT09: doação entregue](images/ct09-entregue.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.10 CT10 – Pedidos urgentes em destaque

- **Requisito:** RF15.
- **Pré-condições:** pedidos de ajuda com urgências diferentes; conta da Gabriela.
- **Passos:** abrir a página inicial e conferir a seção "Pedidos recentes".
- **Resultado esperado:** os pedidos com o selo "Urgente" aparecem primeiro, seguidos dos marcados como "Em breve" e "Sem pressa".
- **Resultado obtido:** conforme o esperado (Figura 46).

**Figura 46 – CT10: pedidos urgentes primeiro na página inicial**

![CT10: pedidos urgentes primeiro na página inicial](images/ct10-inicio-pedidos.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.11 NF01 – Responsividade

- **Requisito:** RNF01.
- **Pré-condições:** conta do João (`joao@doapp.dev`).
- **Passos:** abrir a página inicial e o detalhe de uma doação em uma janela de celular (390 × 844 pixels) e o mesmo detalhe em uma janela de computador (1366 × 860 pixels).
- **Resultado esperado:** no celular, o conteúdo ocupa uma coluna, a navegação fica em uma barra fixa na parte de baixo e o botão "Quero este item" fica visível sem rolar a página; no computador, a navegação fica no cabeçalho e o detalhe se divide em duas colunas.
- **Resultado obtido:** conforme o esperado (Figuras 47 a 49).

**Figura 47 – NF01: página inicial no celular**

![NF01: página inicial no celular](images/nf01-celular-inicio.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 48 – NF01: detalhe da doação no celular**

![NF01: detalhe da doação no celular](images/nf01-celular-doacao.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 49 – NF01: detalhe da doação no computador**

![NF01: detalhe da doação no computador](images/nf01-computador-doacao.jpg)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.12 NF02 – Proteção dos dados de quem pede

- **Requisito:** RNF03.
- **Pré-condições:** pedido "Enxoval para o meu bebê", da Sophia; visitante sem login.
- **Passos:** abrir o pedido no navegador sem entrar na conta; consultar o mesmo pedido diretamente na API (`GET /api/solicitacoes/{id}`).
- **Resultado esperado:** a página mostra o pedido, o bairro e a cidade, mas não o nome, o telefone, o e-mail ou o endereço de quem pediu; a resposta da API não traz o identificador de quem pediu nem dados de contato.
- **Resultado obtido:** conforme o esperado. A resposta da API traz apenas título, descrição, categoria, urgência, bairro, cidade, fotos, situação, datas e o indicador `souDono` (Figuras 50 e 51).

**Figura 50 – NF02: pedido visto por um visitante**

![NF02: pedido visto por um visitante](images/nf02-pedido-visitante.jpg)

*Fonte: elaborado pelos autores (2026).*

**Figura 51 – NF02: resposta da API para o pedido, sem dados de quem pediu**

![NF02: resposta da API para o pedido, sem dados de quem pediu](images/nf02-resposta-api.png)

*Fonte: elaborado pelos autores (2026).*

#### 6.2.13 NF03 – Tempo de resposta

- **Requisitos:** RNF07 e RNF04.
- **Pré-condições:** API em execução com os dados de demonstração.
- **Passos:** no ambiente local, executar 50 vezes cada consulta de busca, sugestões e notificações, e 10 vezes o cadastro de um pedido, que gera as sugestões e a notificação na mesma requisição; registrar o mínimo, a média, o percentil 95 e o máximo. Na versão publicada, executar 20 vezes cada consulta pública de leitura, sem criar nem alterar dados.
- **Resultado esperado:** todas as operações abaixo de 3 segundos.
- **Resultado obtido:** no ambiente local, nenhuma operação passou de 15 ms (Figura 52). Na versão publicada, com a API já ativa, a média ficou entre 80 e 85 ms e o maior tempo foi de 285 ms (Tabela 1). O tempo de quase 1 minuto do primeiro acesso depois da hibernação do plano gratuito, descrito na restrição RE03, não foi reproduzido porque a API estava ativa durante a medição.

**Figura 52 – NF03: tempo de resposta da API no ambiente local**

![NF03: tempo de resposta da API no ambiente local](images/nf03-tempos.png)

*Fonte: elaborado pelos autores (2026).*

**Tabela 1 – Tempo de resposta da versão publicada, em milissegundos**

| Operação | Requisições | Mínimo | Média | Percentil 95 | Máximo |
|---|---:|---:|---:|---:|---:|
| Busca de doações por texto | 20 | 59,0 | 84,8 | 95,8 | 285,5 |
| Busca de pedidos por urgência | 20 | 58,0 | 79,7 | 106,2 | 265,8 |
| Lista de categorias | 20 | 62,6 | 84,9 | 97,4 | 260,6 |

*Fonte: elaborado pelos autores (2026), com medições feitas em 03/12/2026 em https://doapp.onrender.com.*

### 6.3 Testes automatizados

O repositório tem testes automatizados no back-end e no front-end. Os testes do back-end usam JUnit e Mockito, testes de controladores com o Spring MockMvc e testes de integração com um MongoDB real em contêiner, criado pelo Testcontainers. Os testes do front-end usam Vitest e Testing Library e simulam o uso das telas, como preencher um formulário e tocar em um botão. A Tabela 2 mostra o resultado da execução feita em 03/12/2026.

**Tabela 2 – Resultado dos testes automatizados**

| Suíte | Arquivos de teste | Testes executados | Falhas | Ignorados |
|---|---:|---:|---:|---:|
| Back-end (`./mvnw test`) | 54 | 485 | 0 | 22 |
| Front-end (`npx vitest run`) | 72 | 419 | 0 | 0 |
| Total | 126 | 904 | 0 | 22 |

*Fonte: elaborado pelos autores (2026).*

Os 22 testes ignorados do back-end são os de integração que precisam do Docker para criar o contêiner do MongoDB (`PersistenciaMongoTest`, `BatePapoTempoRealTest` e `ArmazenamentoMongoTest`). Eles são pulados automaticamente quando o Docker não está disponível, o que aconteceu no computador usado nesta execução. Esses testes conferem, entre outros pontos, que apenas uma de oito confirmações simultâneas consegue reservar a mesma doação e que a busca encontra palavras no plural e fora de ordem.

### 6.4 Teste de usabilidade

O teste de usabilidade foi realizado em 24/11/2026 com cinco participantes externos à equipe, de 26 a 66 anos, com familiaridade com tecnologia alta (um), média (três) e baixa (uma). Cada participante fez cinco tarefas: criar uma conta, anunciar uma doação, encontrar e pedir um item, publicar um pedido de ajuda e, como doador, escolher quem recebe e combinar a entrega. As sessões usaram o protocolo de pensar em voz alta e terminaram com o questionário System Usability Scale (SUS), que gera uma nota de 0 a 100 (Brooke, 1996). O relatório completo está no arquivo `Artefatos/teste-de-usabilidade.md`, e as respostas do questionário estão no Apêndice B.

**Tabela 3 – Resultados do teste de usabilidade**

| Indicador | Resultado |
|---|---:|
| Tarefas concluídas sem ajuda | 19 de 25 (76%) |
| Tarefas concluídas com ou sem ajuda | 24 de 25 (96%) |
| Média de erros por participante | 6,4 |
| Nota SUS média | 69,5 |
| Menor nota SUS (participante de baixa familiaridade) | 50,0 |

*Fonte: elaborado pelos autores (2026).*

A nota média de 69,5 fica na faixa aceitável, logo acima do limite de 68. A participante de baixa familiaridade com tecnologia precisou de ajuda em três tarefas e não concluiu o anúncio da doação, porque não encontrou a foto na janela de arquivos do computador. O teste identificou dez problemas; a Sprint 3 corrigiu nove deles e, em parte, o PROB-02. O Quadro 13 mostra cada problema e a correção.

**Quadro 13 – Problemas do teste de usabilidade e correções**

| ID | Problema | Severidade | Correção | Situação |
|---|---|:---:|---|---|
| PROB-01 | O participante conversava com o doador achando que já tinha pedido o item, porque o botão "Pedir item" ficava fora da tela | 3 | O botão "Quero este item" fica logo abaixo do título e, no celular, fixo na parte de baixo da tela; a conversa avisa "Você ainda não demonstrou interesse" e permite registrar o interesse ali mesmo | Corrigido |
| PROB-02 | A foto obrigatória na primeira etapa travou a participante de baixa familiaridade | 3 | A foto passou a ser exigida só na publicação, e o rascunho pode ser salvo sem ela | Corrigido em parte: o envio da foto pelo celular por código QR não foi feito |
| PROB-03 | O bairro digitado não era aceito sem escolher uma sugestão da lista | 3 | O bairro digitado igual a uma sugestão é aceito ao sair do campo, e a mensagem passou a ser "Toque no seu bairro na lista para confirmar" | Corrigido |
| PROB-04 | A palavra "pedido" nomeava tanto o pedido de ajuda quanto o interesse por um item | 3 | Os textos passaram a usar "pedido de ajuda" e "interessados" | Corrigido |
| PROB-05 | A busca não encontrava plurais, como "carrinhos" | 3 | A busca compara o radical das palavras e, sem resultados, sugere a categoria provável | Corrigido |
| PROB-06 | O doador não encontrava quem tinha pedido o item | 2 | O perfil mostra o número de interessados em cada doação, e a notificação traz o primeiro nome de quem pediu e abre o pedido | Corrigido |
| PROB-07 | Bairro e cidade começavam vazios no anúncio e no pedido | 2 | Os campos já vêm preenchidos com o bairro e a cidade da conta | Corrigido |
| PROB-08 | Faltava categoria para bicicletas e os exemplos não eram claros | 2 | Foi criada a categoria "Esportes e lazer", cada categoria mostra exemplos e a categoria é sugerida pelo nome do item | Corrigido |
| PROB-09 | O ícone de localização levava a uma página em construção | 2 | O ícone mostra o bairro da conta e abre os dados da conta | Corrigido |
| PROB-10 | Inconsistências visuais no rodapé, no perfil e nas recomendações | 1 | O rodapé muda para quem entrou, o perfil mostra o bairro real e a própria doação não aparece em "Também perto de você" | Corrigido |

*Fonte: elaborado pelos autores (2026).*

## 7 CONSIDERAÇÕES FINAIS

O Doapp atingiu o objetivo geral de conectar doadores e receptores de itens em Belo Horizonte e acompanhar cada doação do anúncio à entrega. Os oito objetivos específicos foram cumpridos: o anúncio em etapas com rascunho, o pedido de ajuda sem comprovantes, as sugestões automáticas com notificação, a busca tolerante a acentos e plurais, o bate-papo em tempo real sem troca de contatos, o controle da reserva com confirmação por código, a verificação de instituições pelo CNPJ e o teste de usabilidade com a correção dos problemas encontrados.

As respostas das entrevistas orientaram decisões concretas da solução. A falta de confiança levou ao selo de instituição verificada, à linha do tempo da reserva e ao código de entrega, que dão ao doador a rastreabilidade pedida pelos entrevistados. A proteção de quem pede levou a mostrar apenas o bairro e o primeiro nome e a concentrar o contato no bate-papo. O peso do celular no acesso à internet levou ao layout pensado primeiro para o celular e à instalação como aplicativo.

O trabalho tem limitações. Três requisitos ficaram fora do escopo entregue: as mensagens de áudio (RF08), o agendamento estruturado da entrega (RF09) e a avaliação entre usuários (RF14). A retirada em domicílio de itens grandes (RF10) foi atendida apenas pelas formas de entrega combinadas entre as partes, sem um serviço de coleta. A barreira do transporte, uma das mais citadas nas entrevistas, continua dependendo de quem doa e de quem recebe. Além disso, o plano gratuito de hospedagem faz a API hibernar depois de 15 minutos sem uso, e a nota SUS da participante de baixa familiaridade com tecnologia ficou no limite do inaceitável.

Como trabalhos futuros, ficam:

a) implementar as mensagens de áudio no bate-papo, atendendo à preferência da persona Aparecida;

b) implementar o agendamento da entrega com data, horário e local confirmados pelas duas partes;

c) implementar a avaliação entre doador e receptor depois da entrega, com regras contra abusos;

d) buscar parcerias com serviços de frete ou voluntários para a retirada de itens grandes;

e) repetir o teste de usabilidade com participantes de baixa familiaridade com tecnologia, para confirmar o efeito das correções;

f) migrar a hospedagem para um plano sem hibernação, garantindo o tempo de resposta também no primeiro acesso.

## REFERÊNCIAS

ASSOCIAÇÃO BRASILEIRA DE RESÍDUOS E MEIO AMBIENTE. **Brasil ultrapassa 81 milhões de toneladas de resíduos em 2024, aponta Panorama da ABREMA**. São Paulo: ABREMA, 15 dez. 2025. Disponível em: https://www.abrema.org.br/2025/12/15/brasil-ultrapassa-81-milhoes-de-toneladas-de-residuos-em-2024-aponta-panorama-da-abrema/. Acesso em: 3 dez. 2026.

BRASIL. Secretaria de Comunicação Social. **No Brasil, 8,6 milhões de pessoas saíram da pobreza entre 2023 e 2024**. Brasília, DF: Secom, 3 dez. 2025. Disponível em: https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2025/12/no-brasil-8-6-milhoes-de-pessoas-sairam-da-pobreza-entre-2023-e-2024. Acesso em: 3 dez. 2026.

BRASILAPI. **BrasilAPI**: documentação. [*S. l.*]: BrasilAPI, c2026. Disponível em: https://brasilapi.com.br/docs. Acesso em: 3 dez. 2026.

BROADCOM. **Spring Boot**. Palo Alto: Broadcom, c2026. Disponível em: https://spring.io/projects/spring-boot. Acesso em: 3 dez. 2026.

BROOKE, John. SUS: a "quick and dirty" usability scale. *In*: JORDAN, Patrick W. *et al*. (ed.). **Usability evaluation in industry**. London: Taylor & Francis, 1996. p. 189-194.

BROWN, Tim. **Design thinking**: uma metodologia poderosa para decretar o fim das velhas ideias. Tradução de Cristina Yamagami. Rio de Janeiro: Elsevier, 2010.

BUTCHER, Isabel. 29 milhões de brasileiros não acessam a Internet, aponta a pesquisa TIC Domicílios. **Mobile Time**, [*S. l.*], 31 out. 2024. Disponível em: https://www.nic.br/noticia/na-midia/29-milhoes-de-brasileiros-nao-acessam-a-internet-aponta-a-pesquisa-tic-domicilios/. Acesso em: 3 dez. 2026.

COOPER, Alan. **The inmates are running the asylum**. Indianapolis: Sams, 1999.

INSTITUTO PARA O DESENVOLVIMENTO DO INVESTIMENTO SOCIAL. **Doações individuais para ONGs e projetos socioambientais em 2022 somam R$ 12,8 bilhões**. São Paulo: IDIS, 2023. Disponível em: https://www.idis.org.br/doacoes-individuais-para-ongs-e-projetos-socioambientais-em-2022-somam-r-128-bilhoes/. Acesso em: 3 dez. 2026.

JONES, Michael; BRADLEY, John; SAKIMURA, Nat. **JSON Web Token (JWT)**. RFC 7519. [*S. l.*]: Internet Engineering Task Force, maio 2015. Disponível em: https://www.rfc-editor.org/rfc/rfc7519. Acesso em: 3 dez. 2026.

KOMOOT. **Photon**: search-as-you-type with OpenStreetMap. [*S. l.*]: Komoot, c2026. Disponível em: https://photon.komoot.io. Acesso em: 3 dez. 2026.

LEAFLET. **Leaflet**: an open-source JavaScript library for interactive maps. [*S. l.*]: Leaflet, c2026. Disponível em: https://leafletjs.com. Acesso em: 3 dez. 2026.

MONGODB. **MongoDB documentation**. New York: MongoDB, c2026. Disponível em: https://www.mongodb.com/docs/. Acesso em: 3 dez. 2026.

NAÇÕES UNIDAS BRASIL. **Objetivo de Desenvolvimento Sustentável 11**: cidades e comunidades sustentáveis. Brasília, DF: ONU Brasil, [20--]. Disponível em: https://brasil.un.org/pt-br/sdgs/11. Acesso em: 3 dez. 2026.

NOMINATIM. **Nominatim manual**. [*S. l.*]: OpenStreetMap Foundation, c2026. Disponível em: https://nominatim.org/release-docs/latest/. Acesso em: 3 dez. 2026.

PONTIFÍCIA UNIVERSIDADE CATÓLICA DE MINAS GERAIS. Sistema Integrado de Bibliotecas. **Orientações para elaboração de trabalhos acadêmicos**: conforme a NBR 14724:2024 da Associação Brasileira de Normas Técnicas (ABNT). 6. ed. Belo Horizonte: PUC Minas, 2025. Disponível em: https://www.pucminas.br/biblioteca. Acesso em: 3 dez. 2026.

REACT. **React**: the library for web and native user interfaces. [*S. l.*]: Meta Open Source, c2026. Disponível em: https://react.dev. Acesso em: 3 dez. 2026.

RENDER. **Render documentation**. San Francisco: Render, c2026. Disponível em: https://render.com/docs. Acesso em: 3 dez. 2026.

SCHWABER, Ken; SUTHERLAND, Jeff. **The Scrum Guide**: the definitive guide to Scrum: the rules of the game. [*S. l.*]: Scrum.org, 2020. Disponível em: https://scrumguides.org/. Acesso em: 3 dez. 2026.

THOMSON, Martin. **Message encryption for Web Push**. RFC 8291. [*S. l.*]: Internet Engineering Task Force, nov. 2017. Disponível em: https://www.rfc-editor.org/rfc/rfc8291. Acesso em: 3 dez. 2026.

THOMSON, Martin; BEVERLOO, Peter. **Voluntary Application Server Identification (VAPID) for Web Push**. RFC 8292. [*S. l.*]: Internet Engineering Task Force, nov. 2017. Disponível em: https://www.rfc-editor.org/rfc/rfc8292. Acesso em: 3 dez. 2026.

## APÊNDICE A – Respostas das entrevistas qualitativas

As entrevistas foram feitas pela equipe com três moradores de Belo Horizonte. As respostas estão transcritas como foram registradas. "N/A" indica pergunta sem resposta.

**Quadro 14 – Respostas de Davi Griebeler**

| Pergunta | Resposta |
|---|---|
| Quando alguém aqui no bairro está precisando de alguma coisa, para quem as pessoas costumam pedir? | Geralmente eu não sei, não costuma chegar essa informação para mim. Mas aqui no bairro quando alguém precisa de alguma coisa eles pedem muito para a Igreja Matriz aqui. E ela dá um jeito de ajudar. |
| Já aconteceu de você ter alguma coisa em casa que não usa mais e querer doar para alguém? Como foi isso? | Já, e eu fiz tipo selecionei as pessoas que realmente precisavam que iam ficar com aquilo. Porque às vezes você doa e a pessoa não fica. |
| Pode me contar um pouco sobre sua experiência com doações? | Não agora, mas já recebi muita doação principalmente das patroas da minha mãe quando a gente era pequeno. E também sempre que eu tenho uma coisa, eu e minha esposa fazemos uma varredura nas coisas que nós não usamos mais e doamos. Às vezes as pessoas doam para a gente, e a gente não usa e a gente doa para frente. |
| Quando você decide doar alguma coisa, como encontra uma pessoa ou instituição que precise daquele item? | Geralmente eu doo para a Igreja ou para brechós que vão fazer venda dessas coisas mais baratas, às vezes a pessoa vai fazer uma feira e ganha um dinheirinho. |
| O que te atrapalha ou te faz desistir na hora de entregar uma doação? | Só se eu ver que a pessoa tá com má vontade para receber a doação. Se não eu doo mesmo, não tenho problema nenhum. |
| Quando você vai doar para alguma instituição, você costuma pesquisar se ela é de confiança? | N/A |
| Quando você vai doar para alguém que não conhece bem, o que te faz confiar nessa pessoa ou instituição? | Geralmente eu vou em Igrejas Católicas ou para, como eu falei, venda de brechó. |
| Por onde a informação sobre quem precisa de doação chega até você? | Sempre pela internet mesmo. |
| Em quais situações você utilizaria uma plataforma para conectar doadores e quem precisa? | Todo tipo de doação. Às vezes a gente tem uma coisa que a gente não usa mais mas para a pessoa vai ser interessante. |
| Existe algo sobre doar ou receber que não perguntamos e que você considera importante? | Quebrar um pouco o paradigma, né?! Aquela coisa de "Ah, meu Deus! Se eu for fazer essa doação será que a pessoa vai gostar?". Acho que todo mundo tem que fazer sua parte e principalmente o desapego é bom para as pessoas. Não a venda, mas a doação quando possível é bem melhor. |
| O que faria você confiar totalmente na plataforma? | Fontes confiáveis, explicar o processo da doação. Por exemplo, vai sair daqui e vai para lá... |

*Fonte: elaborado pelos autores (2026).*

**Quadro 15 – Respostas de Luiza Sivolella**

| Pergunta | Resposta |
|---|---|
| Quando alguém aqui no bairro está precisando de alguma coisa, para quem as pessoas costumam pedir? | Não conheço nenhum canal específico que possibilite pessoas que necessitam de pedir roupas, móveis, brinquedos, comidas para as pessoas do bairro. Acredito que as doações sejam feitas de forma mais independente, para instituições específicas e não diretamente pras pessoas que estão precisando. |
| Já aconteceu de você ter alguma coisa em casa que não usa mais e querer doar para alguém? Como foi isso? | Sim, de tempos em tempos costumo fazer uma limpa nos armários, para doar roupas que não são usadas. Além disso, já tive a oportunidade de doar móveis e outros artigos de casa, porque decidimos comprar algo novo. |
| Pode me contar um pouco sobre sua experiência com doações? | Minha experiência com doações se limita a doações menores de roupas, foram pouquíssimas de itens mais relevantes, mas a experiência dos locais para os quais doei foi ótima, coleta rápida e fácil. Quanto à doação de roupas, ela também costuma ser simples, basta levar até a igreja mais próxima. |
| Quando você decide doar alguma coisa, como encontra uma pessoa ou instituição que precise daquele item? | A forma que acredito ser mais fácil é buscar a igreja mais próxima. Eles sempre têm projetos voltados para a população. Além disso, para doação de móveis, busco no Google algum que faça a retirada. |
| O que te atrapalha ou te faz desistir na hora de entregar uma doação? | Se há dificuldades na entrega, como restrições de horário de atendimento. Para itens maiores, se não há retirada. |
| Quando você vai doar para alguma instituição, você costuma pesquisar se ela é de confiança? | Geralmente minhas doações são entregues em igrejas, que geralmente têm um trabalho social consolidado. Então não costumo buscar muitas informações, mas opto pela conveniência de entregar para a mais próxima. |
| Quando você vai doar para alguém que não conhece bem, o que te faz confiar nessa pessoa ou instituição? | O quanto ela é conhecida e o trabalho divulgado. |
| Por onde a informação sobre quem precisa de doação chega até você? | Instagram e WhatsApp. |
| Em quais situações você utilizaria uma plataforma para conectar doadores e quem precisa? | Sempre que quiser doar algo mais relevante, por exemplo, móveis, eletrodoméstico etc. Acredito que coisas mais simples, como roupa, seguiria entregando na Igreja pela conveniência. |
| Existe algo sobre doar ou receber que não perguntamos e que você considera importante? | Acho que não. |
| O que faria você confiar totalmente na plataforma? | Quantidade de downloads do app. Se há uma página do Instagram mostrando pessoas que já doaram e receberam. Se há outros meios que divulgam o app como algo confiável. |

*Fonte: elaborado pelos autores (2026).*

**Quadro 16 – Respostas de Zelina Prado**

| Pergunta | Resposta |
|---|---|
| Quando alguém aqui no bairro está precisando de alguma coisa, para quem as pessoas costumam pedir? | Roupas e calçados. |
| Já aconteceu de você ter alguma coisa em casa que não usa mais e querer doar para alguém? Como foi isso? | Sim, sempre quando eu vejo que eu tenho alguma coisa que eu e minha família não usa mais e está em boa qualidade eu doo. |
| Pode me contar um pouco sobre sua experiência com doações? | Eu conheço pessoas que conhecem pessoas que precisam de ajuda, e essas pessoas que eu conheço me pedem para ajudar. Eu conheço muitas pessoas e acabo pedindo para elas me ajudarem a ajudar, então além da minha doação eu capto e recolho doações e repasso para as pessoas de confiança que irão ajudar quem está precisando. |
| Quando você decide doar alguma coisa, como encontra uma pessoa ou instituição que precise daquele item? | Através de parentes e amigos, que vêm pedindo doação para eles mesmos ou para outras pessoas. |
| O que te atrapalha ou te faz desistir na hora de entregar uma doação? | Eu sinto prazer de ajudar as pessoas, onde eu souber que está precisando e eu tiver para doar ou tiver como ajudar eu ajudo no maior prazer. O que pode fazer eu desistir é se a pessoa falar que não quer aqueles produtos, pode ser que eu desista para aquela pessoa, mas eu continuo doando para outras pessoas que querem e precisam da minha doação. |
| Quando você vai doar para alguma instituição, você costuma pesquisar se ela é de confiança? | Eu nunca doei para instituição nenhuma. Geralmente é pessoas. Diretamente com as pessoas, entendeu?! Às vezes tem um intermediário porque é alguém que conhece alguém que conheço que está precisando. |
| Quando você vai doar para alguém que não conhece bem, o que te faz confiar nessa pessoa ou instituição? | Eu doo sem pensar no que a pessoa vai fazer com aquela doação. Eu penso que eu faço a minha parte, então não penso que a pessoa vai extraviar aqueles produtos. Eu acredito em quem eu estou doando, eu nunca desacredito, sabe?! Eu só sei que eu fico muito feliz em ajudar. |
| Por onde a informação sobre quem precisa de doação chega até você? | Boca a boca. |
| Em quais situações você utilizaria uma plataforma para conectar doadores e quem precisa? | Eu nunca pensei numa plataforma, geralmente as doações que eu faço são mais para pessoas que eu convivo ou pessoas que convivem com meus parentes ou amigos. |
| Existe algo sobre doar ou receber que não perguntamos e que você considera importante? | Na minha opinião a gente tem que doar sim, doar para aqueles que precisam! Porque às vezes nós temos uma roupa, um calçado que não está usando mais mas está em perfeito estado de conservação, a gente tem que passar para frente. Porque aquilo que nós não estamos usando mais vai servir para outra pessoa que não tem. Então eu acho muito importante a doação e eu continuo doando. E eu fico muito feliz e me sinto muito bem fazendo isso. Eu doo sem olhar a quem. |
| O que faria você confiar totalmente na plataforma? | N/A |

*Fonte: elaborado pelos autores (2026).*

## APÊNDICE B – Respostas do questionário SUS

Respostas dos cinco participantes do teste de usabilidade, na escala de 1 (discordo totalmente) a 5 (concordo totalmente). Nas perguntas ímpares, a contribuição é a nota menos 1; nas pares, 5 menos a nota; a soma é multiplicada por 2,5 (Brooke, 1996).

**Tabela 4 – Respostas do questionário SUS**

| Pergunta | P1 | P2 | P3 | P4 | P5 |
|---|:---:|:---:|:---:|:---:|:---:|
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
| Pontuação SUS | 87,5 | 75,0 | 70,0 | 65,0 | 50,0 |

*Fonte: elaborado pelos autores (2026).*

## APÊNDICE C – PROTÓTIPO DE ALTA FIDELIDADE

O protótipo de alta fidelidade foi feito no Figma depois dos wireframes, já com a identidade visual da versão final: as cores, as fontes Plus Jakarta Sans e Inter, os componentes (botões, campos, selos e cartões) e os estados de vazio e de erro. Ele tem 32 telas de celular e 29 de computador, ligadas pelos fluxos de entrada, doação, pedido de ajuda, reserva e conversa, e está disponível em https://www.figma.com/design/iN78eIxHHY7erffq67O2tw. As Figuras 53 e 54 mostram as principais telas do celular. O Quadro 17 descreve os elementos de interação de cada uma e indica onde a tela correspondente da versão final aparece neste documento e o que mudou na implementação.

**Figura 53 – Protótipo: início, detalhe, fotos e pedido de ajuda**

![a) Início](images/prototipo-03-home.png)
![b) Detalhe da doação](images/prototipo-04-detalhe.png)
![c) Doar: fotos](images/prototipo-11-doar-fotos.png)
![d) Pedir ajuda](images/prototipo-14-novo-pedido.png)

*Fonte: elaborado pelos autores (2026).*

**Figura 54 – Protótipo: interessados, reserva, conversa e instituição**

![a) Interessados no item](images/prototipo-32-pedidos-item.png)
![b) Detalhe da reserva](images/prototipo-07-reserva.png)
![c) Conversa](images/prototipo-09-conversa.png)
![d) Cadastro de instituição](images/prototipo-24-instituicao.png)

*Fonte: elaborado pelos autores (2026).*

**Quadro 17 – Elementos de interação do protótipo e versão final**

| Tela do protótipo | Elementos de interação | Na versão final |
|---|---|---|
| Início (Figura 53a) | Campo de busca com botão de filtros; atalhos por categoria em chips; cartões de doação que abrem o detalhe; sino de notificações com indicador de não lidas | Implementado. A busca fica no cabeçalho e os filtros na página de resultados; os pedidos urgentes aparecem primeiro. O contador "itens doados no bairro" e o botão de favoritar não foram implementados (Figuras 19, 46 e 47) |
| Detalhe da doação (Figura 53b) | Galeria de fotos com contador; botões de compartilhar e voltar; cartão de quem doa; cartões de condição, entrega e prazo; botão para pedir o item | Implementado. O botão "Quero este item" fica abaixo do título e, no celular, fixo na parte de baixo da tela; instituições mostram o selo de verificada. A nota de avaliação de quem doa ficou fora, junto com o RF14 (Figuras 28, 42, 48 e 49) |
| Doar: fotos (Figura 53c) | Assistente em etapas com barra de progresso; escolha da foto de capa; botão para adicionar fotos; dicas para a foto | Implementado com quatro etapas (fotos, detalhes, entrega e revisão), até 10 fotos e rascunho salvo a cada etapa. Depois do teste de usabilidade, a foto passou a ser exigida só na publicação (Figuras 20, 29 e 30) |
| Pedir ajuda (Figura 53d) | Campo "O que você precisa"; categoria em chips; cartões de urgência; aviso para não informar telefone ou endereço; foto de referência opcional | Implementado em três etapas. A urgência passou a "Sem pressa", "Em breve" e "Urgente", com texto acolhedor (Figuras 31 e 32) |
| Interessados no item (Figura 54a) | Lista de quem pediu, com mensagem e forma de entrega; botões "Conversar" e "Escolher"; aviso de que os outros pedidos são encerrados | Implementado. A lista mostra o primeiro nome de cada interessado, e a escolha pede confirmação antes de reservar (Figuras 39 e 40) |
| Detalhe da reserva (Figura 54b) | Linha do tempo da reserva; cartão do item; orientação para combinar pelo bate-papo; botões "Conversar", "Propor dia e horário" e "Recebi o item" | Implementado, com o código QR e os 6 números de entrega e o botão "Já recebi o item". O botão "Propor dia e horário" não foi implementado, porque o agendamento (RF09) ficou fora do escopo (Figuras 41, 43, 44 e 45) |
| Conversa (Figura 54c) | Dicas de segurança no topo; mensagens com indicação de leitura; mensagem de áudio; cartão de proposta de retirada com "Confirmar" e "Sugerir outro"; campo de texto e envio | Implementado com dicas de segurança, entrega em tempo real e indicação "Vista". Áudio (RF08) e proposta de retirada (RF09) ficaram fora do escopo; dia, hora e local são combinados por mensagem (Figuras 37 e 38) |
| Cadastro de instituição (Figura 54d) | Assistente em três etapas; nome, CNPJ, tipo em chips e responsável; envio de comprovante; aviso sobre o selo de verificada | Implementado em uma única tela de cadastro. O CNPJ é conferido automaticamente na Receita Federal pela BrasilAPI, o que dispensa o envio de comprovante, e o tipo indica se a instituição recebe, faz ou recebe e faz doações (Figuras 26, 27 e 28) |

*Fonte: elaborado pelos autores (2026).*

## APÊNDICE D – DIAGRAMAS AMPLIADOS

**Figura 55 – Arquitetura da solução (versão ampliada)**

![Arquitetura da solução](images/arquitetura.png)

*Fonte: elaborado pelos autores (2026).*

**Figura 56 – Diagrama do modelo de dados (versão ampliada)**

![Diagrama do modelo de dados](images/modelo-de-dados.png)

*Fonte: elaborado pelos autores (2026).*
