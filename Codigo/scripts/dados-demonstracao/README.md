# Dados de demonstração

Cria um cenário completo do Doapp pela API, como se várias pessoas estivessem usando o app: contas, doações com foto, pedidos de ajuda, reservas em todas as etapas, conversas e sugestões do match. Serve para apresentar e testar sem começar com o app vazio.

## Como usar

1. Suba o projeto, na pasta `Codigo`:

   ```bash
   docker compose up --build -d
   ```

2. Rode o script, na raiz do repositório (precisa do Node 18 ou mais novo):

   ```bash
   node Codigo/scripts/dados-demonstracao/criar.mjs
   ```

3. Abra http://localhost:5173 e entre com uma das contas abaixo.

Se os dados já existirem, o script avisa e não cria nada. Para começar do zero, apague o banco local (isso remove **todos** os dados do seu Docker) e rode de novo:

```bash
cd Codigo
docker compose down -v
docker compose up -d
```

Para usar outra API, defina `API_URL` (o padrão é `http://localhost:8080`).

## Contas

A senha de todas é `doapp1234`.

| Conta | E-mail | O que tem para mostrar |
|---|---|---|
| Maria Souza | `maria@doapp.dev` | Doadora: pedidos recebidos no carrinho e nos casacos, berço reservado para a Sophia e mensagens novas |
| Sophia Duarte Alves | `sophia@doapp.dev` | Gestante (persona): reserva do berço com a linha do tempo, conversa com a Maria e sugestões do match |
| Pedro Felipe Vieira | `pedro@doapp.dev` | Doa móveis (persona): sofá entregue e mesa reservada |
| Bazar da Paróquia São José | `bazar@doapp.dev` | Instituição (Aparecida): sofá recebido e pedido de móveis |
| Lar Esperança | `lar@doapp.dev` | Instituição: pedidos urgentes e conversa com a Gabriela |
| Gabriela Tido Silva | `gabriela@doapp.dev` | Doadora (persona): livros, cozinha e cama |
| João Lima | `joao@doapp.dev` | Pediu o berço (pedido encerrado) e conversa sobre o carrinho |

## O que é criado

- **12 doações com foto**, em 9 categorias.
- **6 pedidos de ajuda**, com urgência alta, média e baixa.
- **Reservas em todas as etapas:** pendente, confirmada, encerrada (quando o doador escolhe outra pessoa) e entregue.
- **4 conversas**, iniciadas pela doação, pelo pedido e pela reserva.
- **Sugestões do match**, geradas pela própria API quando a categoria da doação combina com um pedido aberto.

As fotos da pasta `fotos/` são ilustrações com os ícones e as cores do Doapp.
