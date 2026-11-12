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

As fotos da pasta `fotos/` são fotos reais em domínio público ou CC0 (uso livre, sem exigir crédito), encontradas pelo [Openverse](https://openverse.org):

| Foto | Origem | Licença |
|---|---|---|
| `berco.webp` | [Rawpixel](https://www.rawpixel.com/image/6051660/free-public-domain-cc0-photo) | CC0 |
| `bicicleta.jpg` | [StockSnap](https://stocksnap.io/photo/exercise-fitness-CIVH84GG03) | CC0 |
| `carrinho.webp` | [Rawpixel](https://www.rawpixel.com/image/5904710/photo-image-public-domain-red-free) | CC0 |
| `casacos.webp` | [Rawpixel](https://www.rawpixel.com/image/5938724/clothes-hangers) | CC0 |
| `cesta.webp` | [Rawpixel](https://www.rawpixel.com/image/9658081/image-public-domain-food-photo) | CC0 |
| `estante.jpg` | [StockSnap](https://stocksnap.io/photo/bookshelf-shelves-14B430281B) | CC0 |
| `jogo-de-cama.jpg` | [StockSnap](https://stocksnap.io/photo/bed-sheet-8G736CHNLE) | CC0 |
| `liquidificador.webp` | [Rawpixel](https://www.rawpixel.com/image/447947/free-photo-image-smoothie-blender-orange) | CC0 |
| `livros.jpg` | [StockSnap](https://stocksnap.io/photo/school-books-S059QDGBOG) | CC0 |
| `mesa.jpg` | [StockSnap](https://stocksnap.io/photo/dining-table-LTCQNB2L7A) | CC0 |
| `panelas.webp` | [Rawpixel](https://www.rawpixel.com/image/6020086/photo-image-public-domain-kitchen-free) | CC0 |
| `sofa.jpg` | [Flickr](https://www.flickr.com/photos/62090547@N02/22379869725) | Domínio público |
