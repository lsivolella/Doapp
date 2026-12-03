# Requisitos

Situação de cada requisito ao fim da Sprint 3 (03/12/2026), conferida com o código e com o plano de testes da [documentação do projeto](../Documentacao/README.md).

## Requisitos funcionais

| ID | Descrição | Situação | Como foi atendido |
|---|---|---|---|
| RF01 | O doador deve poder cadastrar uma doação com foto, descrição e categoria | Atendido | Assistente de cadastro com 1 a 10 fotos, descrição obrigatória e categoria |
| RF02 | O receptor deve poder cadastrar uma solicitação com poucos campos obrigatórios | Atendido | O pedido exige apenas título, categoria, urgência, bairro e cidade; descrição e foto são opcionais |
| RF03 | Instituições devem poder se cadastrar como receptores verificados | Atendido | Cadastro de instituição com tipo, responsável e CNPJ conferido na Receita Federal |
| RF04 | O sistema deve sugerir automaticamente combinações (match) entre doações e solicitações | Atendido | Combinação automática por categoria e cidade ao publicar doações e ao criar ou editar pedidos |
| RF05 | O receptor deve ser notificado quando surgir uma doação compatível | Atendido | Notificação no aplicativo e push no celular para quem fez o pedido |
| RF06 | O usuário deve poder filtrar doações por categoria, localização e urgência | Atendido | Filtros por categoria, cidade e urgência, combinados com a busca por palavra. A urgência vale para os pedidos, já que as doações não têm urgência |
| RF07 | Doador e receptor devem poder conversar diretamente pela plataforma | Atendido | Bate-papo em tempo real iniciado pela doação, pelo pedido ou pela reserva |
| RF08 | O contato entre doador e receptor deve permitir mensagens de áudio, além de texto | Fora do escopo | As mensagens são somente de texto. O áudio exigiria armazenamento de arquivos de áudio e regras de privacidade próprias e não foi priorizado nas três sprints |
| RF09 | Doador e receptor devem poder agendar data e horário da retirada ou entrega | Fora do escopo | Não há agenda com data e horário. Dia, hora e local da entrega são combinados pelo bate-papo, e a tela da reserva orienta isso |
| RF10 | O sistema deve oferecer a opção de retirada em domicílio para itens de grande porte | Parcialmente atendido | O doador escolhe entre a combinar, retirada no local, ponto de encontro e posso entregar. Não há tratamento específico para itens de grande porte nem serviço de coleta |
| RF11 | O status da doação deve ficar visível (disponível, reservada, entregue) | Atendido | Situações disponível, reservada, entregue, expirada e cancelada, visíveis no detalhe da doação, nas listas e na linha do tempo da reserva |
| RF12 | Instituições parceiras confiáveis devem exibir um selo de verificação | Atendido | Selo "Instituição verificada" para instituições com CNPJ ativo, exibido no detalhe da doação e nos cartões |
| RF13 | O sistema não deve exigir comprovações excessivas do receptor | Atendido | Nenhum documento é exigido de pessoa física; o pedido pede só título, categoria, urgência, bairro e cidade. O CNPJ é opcional para instituições e não impede o cadastro |
| RF14 | Doadores e receptores devem poder se avaliar após a doação | Fora do escopo | A avaliação exigiria regras contra avaliações abusivas e moderação. A coleção `avaliacoes` foi modelada, mas não foi implementada no prazo |
| RF15 | Necessidades urgentes devem aparecer em destaque | Atendido | Selo "Urgente" e pedidos urgentes primeiro na página inicial e nas sugestões |

## Requisitos não funcionais

| ID | Descrição | Situação | Como foi atendido |
|---|---|---|---|
| RNF01 | A aplicação deve ser responsiva, funcionando em celular e computador | Atendido | Layout adaptado ao celular e ao computador, com barra de navegação inferior abaixo de 1024 px |
| RNF02 | A interface deve ser simples, com poucos cliques, adequada a usuários com pouca familiaridade com tecnologia | Atendido | Assistentes em etapas, preenchimento por CEP e pela conta, mensagens de erro junto ao campo. Teste de usabilidade com 96% de tarefas concluídas e SUS 69,5 |
| RNF03 | Os dados dos receptores não devem ser expostos publicamente | Atendido | As respostas públicas não trazem identificador, telefone, e-mail ou endereço de quem pede; o doador vê só o primeiro nome do interessado; a localização aparece por bairro e cidade |
| RNF04 | O sistema deve estar disponível 24 horas por dia, 7 dias por semana | Parcialmente atendido | A aplicação fica publicada em tempo integral, mas o plano gratuito da Render hiberna a API após 15 minutos sem acesso, e o primeiro acesso depois disso leva cerca de 1 minuto |
| RNF05 | O front-end deve ser desenvolvido em React e o back-end em Spring Boot | Atendido | Front-end em React 19 e back-end em Spring Boot 4 |
| RNF06 | O código deve ser publicado em repositório público no GitHub | Atendido | Código publicado no GitHub, na organização ICEI-PUC-Minas-PPLES-TI |
| RNF07 | Busca, match e notificação devem responder em até 3 segundos | Atendido | Menos de 15 ms no ambiente local e menos de 300 ms na versão publicada já ativa |
| RNF08 | A comunicação da plataforma deve ter tom acolhedor e sem julgamento | Atendido | Textos como "Escolha o que for mais verdadeiro para você" na urgência do pedido e "Que bom que deu certo! Aproveite." na entrega |
