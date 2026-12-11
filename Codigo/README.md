# Código do projeto

Esta pasta reúne todo o código-fonte do Doapp. O projeto é organizado como um monorepo, com o front-end e o back-end separados em pastas próprias.

| Pasta | Tecnologia | Descrição |
|---|---|---|
| [`frontend`](frontend) | React | Interface web usada por doadores, receptores e instituições |
| [`backend`](backend) | Spring Boot | API REST com as regras de negócio e o acesso ao banco de dados |

O front-end se comunica com o back-end por meio de requisições HTTP à API.

## Estrutura

```
Codigo/
├── docker-compose.yml    sobe banco, API e front-end juntos
├── scripts/              carga dos dados de demonstração
├── frontend/
│   └── src/
│       ├── components/   componentes reutilizáveis
│       ├── features/     uma pasta por funcionalidade (doação, pedido, reserva, bate-papo…)
│       ├── pages/        telas ligadas às rotas
│       ├── layouts/      moldura das páginas
│       ├── services/     chamadas à API e a serviços externos
│       └── …             hooks, types, config, theme, utils e test (detalhes no README do front-end)
└── backend/
    └── src/main/java/br/pucminas/doapp/
        ├── controller/   endpoints da API
        ├── service/      regras de negócio
        ├── repository/   acesso ao banco de dados
        ├── model/        entidades
        ├── dto/          objetos de entrada e saída da API
        ├── config/       configurações (CORS, segurança)
        └── exception/    tratamento de erros
```

## Como executar

### Pré-requisitos

| Ferramenta | Versão | Para quê |
|---|---|---|
| Java (JDK) | 25 | API Spring Boot |
| Node.js | 22 | Front-end React |
| Docker Desktop | atual | Rodar tudo junto com Docker Compose (no Windows, ative a integração com o WSL em Settings → Resources → WSL Integration) |

O Maven não precisa ser instalado: o projeto usa o Maven Wrapper (`./mvnw`).

### Tudo de uma vez com Docker Compose

Na pasta `Codigo/`:

```bash
cp .env.example .env      # opcional: só se for usar o MongoDB Atlas
docker compose up --build
```

| Serviço | Endereço |
|---|---|
| Front-end | http://localhost:5173 |
| API | http://localhost:8080 |
| MongoDB | localhost:27017 |

Sem `MONGODB_URI` no `.env`, a API usa o MongoDB que o próprio Compose sobe.

### Só a API, sem Docker

Precisa de um MongoDB rodando (local na porta 27017 ou no Atlas):

```bash
cd backend
./mvnw spring-boot:run
```

Para usar o Atlas, defina a variável antes de rodar:

```bash
export MONGODB_URI="mongodb+srv://usuario:senha@cluster.xxxxx.mongodb.net/doapp"
./mvnw spring-boot:run
```

Na primeira vez que sobe, a API cria as categorias iniciais. Para conferir:

```bash
curl http://localhost:8080/actuator/health   # {"status":"UP"}
curl http://localhost:8080/api/categorias    # lista de categorias
```

### Só o front-end, sem Docker

Com a API rodando (veja acima), em outro terminal:

```bash
cd frontend
npm ci
npm run dev
```

O site abre em http://localhost:5173. As chamadas para `/api` são encaminhadas para a API em `http://localhost:8080`, então não é preciso configurar CORS nem endereço em desenvolvimento. Scripts, estrutura de pastas e como chamar a API estão no [README do front-end](frontend/README.md).

### Testes

```bash
cd backend
./mvnw test
```

```bash
cd frontend
npm test
```

Nenhum dos dois precisa da API rodando. A exceção é o `PersistenciaMongoTest` do back-end, que confere o que cada fluxo grava num MongoDB de verdade: ele sobe o banco num contêiner com o Testcontainers e precisa do Docker aberto. Sem Docker, esse teste é pulado e os outros rodam normalmente.

### Login e chave do JWT

Para usar as telas que exigem conta (como Adicionar), crie uma conta em http://localhost:5173/criar-conta.

O login emite um token JWT assinado com a chave `JWT_SEGREDO` (pelo menos 32 caracteres):

- **Desenvolvimento:** a API sobe no perfil `dev`, que é o padrão quando `SPRING_PROFILES_ACTIVE` não é definido. Esse perfil já tem uma chave de desenvolvimento, em [`application-dev.yml`](backend/src/main/resources/application-dev.yml).
- **Produção:** use `SPRING_PROFILES_ACTIVE=prod` e defina `JWT_SEGREDO` com uma chave aleatória e secreta. Sem ela, a API não sobe. Para gerar uma chave:

  ```bash
  openssl rand -base64 48
  ```

As durações da sessão ficam no bloco `doapp.jwt` do `application.yml`: 12 horas sem "Manter conectado" e 7 dias com ele.

Trocar a senha encerra todas as sessões da conta na hora. Cada token leva a versão da sessão da conta (claim `sv`), e a troca de senha aumenta essa versão.

### Limites contra força bruta

Para ninguém ficar chutando senhas ou criando contas em massa, a API responde **429** depois de:

| Ação | Limite |
|---|---|
| Login com senha errada, na mesma conta e no mesmo IP | 5 a cada 15 minutos |
| Login com senha errada, no mesmo IP (qualquer conta) | 20 a cada 15 minutos |
| Cadastro e "Esqueci minha senha", no mesmo IP | 10 por hora |

Um login certo zera os erros da conta. Os contadores ficam na memória da API, o que basta para uma instância só.

**Em produção**, atrás de um proxy (Render, Railway, Nginx), defina `FORWARD_HEADERS_STRATEGY=native`. Sem isso, a API vê todo mundo com o IP do proxy e o limite por IP barraria todos ao mesmo tempo.

### E-mails (recuperação de senha)

O "Esqueci minha senha" envia um link por e-mail, que vale 30 minutos e uma vez só.

O e-mail vai para a caixa de entrada real da pessoa, por um servidor SMTP configurado com as variáveis abaixo. No Docker Compose, preencha-as no `.env` (veja o `.env.example`).

Sem `MAIL_HOST`, a API sobe e avisa no log, mas não envia e-mails. No perfil `dev`, o link também aparece no log da API, o que ajuda a testar sem SMTP.

| Variável | Uso |
|---|---|
| `MAIL_HOST`, `MAIL_PORT` | Servidor SMTP: `smtp.gmail.com` ou `smtp-relay.brevo.com`, porta `587` |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Login do SMTP. No Gmail, a senha é uma [senha de app](https://myaccount.google.com/apppasswords), não a da conta |
| `APP_URL` | Endereço do front-end, usado no link do e-mail (por exemplo, `https://doapp.com.br`) |
| `DOAPP_EMAIL_REMETENTE` | Remetente (o padrão é `Doapp <nao-responda@doapp.com.br>`) |

### Verificação de instituições (CNPJ)

O CNPJ informado por uma instituição, no cadastro ou na tela da conta, é conferido na [BrasilAPI](https://brasilapi.com.br/docs#tag/CNPJ), que é gratuita e não pede chave. O front-end consulta a mesma API enquanto a pessoa digita, só para mostrar a razão social; quem decide o selo é a API do Doapp.

| Resultado | `instituicao.verificacao` | O que acontece |
|---|---|---|
| Dígitos verificadores errados | — | Erro `400` no campo `cnpj`, sem consultar a BrasilAPI |
| A Receita não conhece o CNPJ | — | Erro `400` no campo `cnpj` |
| CNPJ ativo | `VERIFICADO` | Ganha o selo "Instituição verificada" e guarda a `razaoSocial` |
| CNPJ baixado, suspenso ou inapto | `NAO_ATIVO` | A conta funciona, sem o selo |
| BrasilAPI fora do ar | `PENDENTE` | O cadastro segue; um job tenta de novo de hora em hora (`doapp.brasilapi.reverificacao-cron`) |

O mesmo CNPJ já conferido não é consultado de novo ao salvar a conta. As doações trazem `doadorVerificado` (na vitrine, na busca e no detalhe) para o front-end mostrar o selo. Para usar outro endereço da API, defina `BRASILAPI_URL`.

### Fotos das doações

As fotos ficam no próprio MongoDB, com o GridFS (coleções `fotos.files` e `fotos.chunks`). Assim elas ficam junto dos dados e não somem quando a API reinicia num servidor sem disco permanente, como o plano gratuito da Render. Os limites (quantidade, tamanho e formatos) estão no bloco `doapp.doacoes` do `application.yml`.

Para guardar as fotos numa pasta do disco, defina `DOAPP_FOTOS_ARMAZENAMENTO=local`. A pasta padrão é `backend/uploads/fotos` (fora do Git) e muda com `DOAPP_FOTOS_DIRETORIO`.

A foto de referência dos pedidos usa o mesmo armazenamento, numa pasta com o id do pedido, e é servida pelo mesmo `GET /api/fotos/{id}/{arquivo}`. Vale o mesmo tamanho e formatos; a quantidade (uma) está em `doapp.solicitacoes.fotos-maximo`.

## API

### Endpoints disponíveis

| Método | Caminho | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/auth/cadastro` | público | Cria a conta e já devolve a sessão (409 se o e-mail já existir) |
| POST | `/api/auth/login` | público | Devolve `{ token, expiraEm, usuario }` (401 com e-mail ou senha incorretos) |
| GET | `/api/auth/eu` | logado | Dados da própria conta |
| POST | `/api/auth/logout` | logado | Encerra o token usado na requisição |
| POST | `/api/auth/esqueci-senha` | público | Envia o link de redefinição por e-mail (sempre 204, exista ou não a conta) |
| POST | `/api/auth/redefinir-senha` | público | Troca a senha com o token do link e encerra todas as sessões da conta |
| GET | `/api/categorias` | público | Lista as categorias em ordem alfabética |
| GET | `/api/doacoes/rascunho` | logado | Rascunho de doação do usuário (204 se não houver) |
| GET | `/api/doacoes/buscar` | público | Busca doações disponíveis e reservadas por `q`, `categoriaId` e `cidade` (veja "Busca"); traz `souDoador` nas do usuário logado |
| GET | `/api/doacoes/minhas` | logado | Todas as doações do usuário, de qualquer situação, das mais recentes para as mais antigas; as disponíveis trazem `totalPedidos` |
| POST | `/api/doacoes` | logado | Cria o rascunho (409 se já existir um) |
| GET | `/api/doacoes/{id}` | público* | Doação publicada; um rascunho só para quem o criou |
| PUT | `/api/doacoes/{id}` | dono | Atualiza o rascunho ou edita uma doação disponível; na disponível, confere tudo como na publicação (409 se estiver reservada ou encerrada) |
| DELETE | `/api/doacoes/{id}` | dono | Descarta o rascunho e as fotos dele |
| POST | `/api/doacoes/{id}/fotos` | dono | Envia uma foto (multipart, campo `arquivo`) a um rascunho ou doação disponível |
| DELETE | `/api/doacoes/{id}/fotos/{fotoId}` | dono | Remove uma foto; a doação disponível não pode ficar sem nenhuma |
| POST | `/api/doacoes/{id}/publicar` | dono | Confere tudo e publica por 30 dias |
| POST | `/api/doacoes/{id}/cancelar` | dono | Cancela uma doação disponível e encerra os pedidos pendentes (409 se estiver reservada ou encerrada) |
| POST | `/api/doacoes/{id}/reservas` | logado | "Quero este item": o usuário demonstra interesse numa doação disponível (409 se for a própria, se não estiver disponível ou se já pediu) |
| GET | `/api/doacoes/{id}/reservas` | doador | Pedidos da doação (pendentes, confirmado e entregue), com o primeiro nome de quem pediu |
| GET | `/api/reservas/minhas` | logado | Pedidos feitos pelo usuário |
| GET | `/api/reservas/{id}` | doador ou receptor | Um pedido; para quem não participa, 404 |
| POST | `/api/reservas/{id}/confirmar` | doador | Reserva a doação para este pedido e encerra os outros pendentes (409 se a doação já foi reservada) |
| POST | `/api/reservas/{id}/revogar` | doador | Desfaz a confirmação; a doação volta a `DISPONIVEL` |
| POST | `/api/reservas/{id}/cancelar` | receptor | Desiste do pedido, pendente ou já confirmado (se confirmado, a doação volta a `DISPONIVEL`) |
| POST | `/api/reservas/{id}/receber` | receptor | Confirma o recebimento; pedido e doação passam a `ENTREGUE` |
| POST | `/api/conversas` | logado | Começa a conversa sobre `doacaoId`, `solicitacaoId` ou `reservaId` (informe só um): 201 se for nova, 200 com a que já existia |
| GET | `/api/conversas` | logado | Conversas com mensagens, das mais recentes para as mais antigas, com a última mensagem e as não lidas |
| GET | `/api/conversas/nao-lidas` | logado | Total de mensagens não lidas, para o aviso na navegação |
| GET | `/api/conversas/{id}` | participante | Uma conversa; para quem não participa, 404 |
| GET | `/api/conversas/{id}/mensagens` | participante | As 100 mensagens mais recentes; com `?desde=<ISO-8601>`, só as enviadas a partir desse instante |
| POST | `/api/conversas/{id}/mensagens` | participante | Envia uma mensagem de texto (`conteudo`, até 1000 caracteres) |
| POST | `/api/conversas/{id}/leitura` | participante | Marca como lidas as mensagens que a outra pessoa enviou |
| GET | `/api/fotos/{doacaoId}/{arquivo}` | público | Arquivo da foto |
| GET | `/api/perfil` | logado | Contadores e listas das abas Doando, Doados, Pedindo e Recebidos |
| GET | `/api/notificacoes` | logado | Notificações do usuário, das mais novas para as mais antigas (`limite` padrão 50, até 100) |
| GET | `/api/notificacoes/nao-lidas` | logado | `{ total }` de notificações não lidas |
| POST | `/api/notificacoes/{id}/lida` | logado | Marca uma notificação como lida (404 se não for do usuário) |
| POST | `/api/notificacoes/lidas` | logado | Marca todas como lidas |
| POST | `/api/solicitacoes` | logado | Cadastra um pedido (obrigatórios: `titulo`, `categoriaId`, `urgencia`) |
| GET | `/api/solicitacoes/buscar` | público | Busca pedidos abertos por `q`, `categoriaId`, `cidade` e `urgencia` |
| GET | `/api/solicitacoes/{id}` | público | Pedido, sem dados de quem pediu; `souDono` diz se é do usuário logado |
| PUT | `/api/solicitacoes/{id}` | dono | Edita um pedido aberto |
| POST | `/api/solicitacoes/{id}/cancelar` | dono | Cancela um pedido aberto (não dá para reabrir) |
| POST | `/api/solicitacoes/{id}/fotos` | dono | Envia a foto de referência opcional (multipart, campo `arquivo`; no máximo 1) |
| DELETE | `/api/solicitacoes/{id}/fotos/{fotoId}` | dono | Remove a foto de referência |
| GET | `/api/combinacoes` | logado | Sugestões de doações para os pedidos abertos do usuário, urgentes primeiro (`solicitacaoId` restringe a um pedido) |
| POST | `/api/combinacoes/{id}/aceitar` | receptor | Aceita a sugestão e devolve o pedido de reserva da doação (409 se ela não estiver mais disponível) |
| POST | `/api/combinacoes/{id}/recusar` | receptor | Recusa a sugestão; ela não volta a aparecer |
| GET | `/actuator/health` | público | Saúde da API (usado no deploy) |

A leitura (`GET /api/**`) é pública, menos `/api/auth/eu`, `/api/doacoes/rascunho`, `/api/doacoes/minhas`, as reservas, as combinações, as conversas, o perfil e as notificações, que trazem dados de quem está logado. Criar, editar ou excluir exige login: envie o token no cabeçalho `Authorization: Bearer <token>`. Um token vencido, adulterado ou encerrado pelo logout devolve 401. Um job diário marca como `EXPIRADA` as doações cujo prazo terminou.

A urgência de um pedido é `BAIXA`, `MEDIA` ou `ALTA` (na tela: "Sem pressa", "Em breve" e "Urgente"). A resposta de um pedido nunca traz o `receptorId` nem contatos de quem pediu (RNF03). Editar ou cancelar um pedido que não está aberto devolve 409.

### Busca

A busca por texto (`q`) procura cada palavra separadamente no título, na descrição e nas tags (só título e descrição nos pedidos), em qualquer ordem e sem diferenciar acento e maiúsculas. Cada palavra é comparada pelo radical, sem o plural: "carrinhos de bebê" encontra "Carrinho de bebê dobrável", e "coberta" encontra "Cobertores". Palavras de ligação como "de", "para" e "com" são ignoradas. A regra fica em `TextoBusca.palavrasDaBusca`.

Quando nada é encontrado, o front-end sugere a categoria provável do termo ("Ver tudo em Móveis"), com as mesmas palavras-chave usadas para sugerir a categoria no cadastro (`features/categoria/exemplos.ts`).

### Sugestões (match)

Quando uma doação é publicada ou um pedido é criado ou editado, o sistema grava em `combinacoes` os pares compatíveis: mesma categoria e mesma cidade (sem diferenciar acento e maiúsculas), entre pessoas diferentes. O índice único por par evita sugestão repetida, inclusive depois de recusada.

Só o receptor vê as sugestões. Aceitar cria o pedido de reserva, e o doador continua decidindo; se a pessoa já tinha pedido o item, o pedido existente é aproveitado. Uma sugestão deixa de aparecer quando a doação não está mais disponível ou quando o pedido, depois de editado, não combina mais.

### Reserva e status da doação

A situação de uma doação é `DISPONIVEL → RESERVADA → ENTREGUE` (`EXPIRADA` se o prazo termina sem reserva). Vários receptores podem pedir o mesmo item; o doador confirma **um** pedido, a doação passa a `RESERVADA`, continua na lista e deixa de aceitar pedidos, e os demais pedidos pendentes são encerrados. A reserva pode ser desfeita pelo doador (`revogar`) ou pelo receptor (`cancelar`), e a doação volta a `DISPONIVEL`. O ciclo termina quando o receptor confirma o recebimento ("Recebi o item") ou quando o doador confirma a entrega com o código do receptor (veja abaixo). A home e a busca listam `DISPONIVEL` e `RESERVADA`; `ENTREGUE` sai delas.

Cada pedido é um documento da coleção `reservas`, com a situação própria: `PENDENTE`, `CONFIRMADA`, `ENTREGUE`, `CANCELADA`, `REVOGADA` e `ENCERRADA`. Quem cancelou ou foi dispensado pode pedir de novo, reaproveitando o mesmo documento.

- A confirmação usa uma atualização condicional no banco ("só se a doação estiver `DISPONIVEL`"), então dois cliques ou dois dispositivos nunca reservam a mesma doação duas vezes.
- A resposta nunca traz o `receptorId`. O doador vê só o primeiro nome do receptor (ou o nome da instituição); contato só será liberado no chat, com aprovação das duas partes.
- **Código de entrega:** ao confirmar a reserva, a API gera um código de 6 números (`codigoEntrega`), que só o receptor vê, e só enquanto a reserva está `CONFIRMADA`. O front mostra o código e um QR code que aponta para `/reservas/{id}/entregar?codigo=...`. Na hora da entrega, o doador escaneia o QR com a câmera do celular (ou digita os números) e confirma com `POST /api/reservas/{id}/entregar` `{ "codigo": "482913" }`. A reserva fica `ENTREGUE` com `confirmacaoEntrega = CODIGO` (pelo "Recebi o item", fica `RECEBIMENTO`). Código errado devolve `400` no campo `codigo` sem revelar nada; depois de 5 erros em 15 minutos, `429`. Reservas confirmadas antes desta versão ganham o código quando o receptor abre o pedido.
- `GET /api/doacoes/{id}` acrescenta o que depende de quem olha: `souDoador`, `minhaReserva` (o pedido do usuário logado) e `totalPedidos` (pedidos pendentes, só para o doador).

### Perfil e notificações

O perfil (`GET /api/perfil`) separa o que é do usuário em quatro abas: **Doando** (doações `DISPONIVEL` e `RESERVADA`), **Doados** (`ENTREGUE`), **Pedindo** (pedidos `ABERTA` e reservas `PENDENTE` ou `CONFIRMADA`) e **Recebidos** (pedidos `ATENDIDA` e reservas `ENTREGUE`). Os contadores são calculados a partir dessas mesmas listas, então sempre batem.

Cada notificação é um documento da coleção `notificacoes`, com `tipo` (`STATUS`, `COMBINACAO` ou `MENSAGEM`), `titulo`, `mensagem` (o texto de apoio), `link` para o item no app, `fotoUrl` (a primeira foto da doação, mostrada como miniatura) e `lida`. Hoje são geradas as de match (`COMBINACAO`) e as de mudança de status (`STATUS`):

| Quando | Quem recebe | Link |
|---|---|---|
| Uma doação publicada combina com um pedido aberto | quem fez o pedido | `/pedidos/{id}` |
| Um pedido criado ou editado combina com doações disponíveis (um aviso só para todas as novas) | quem fez o pedido | `/pedidos/{id}` |
| Alguém demonstra interesse no item ("Maria quer “Berço”") | doador | `/reservas/{id}` |
| O doador confirma o pedido | receptor | `/reservas/{id}` |
| Outro pedido foi confirmado | receptores que ficaram de fora | `/reservas/{id}` |
| O doador desfaz a confirmação | receptor | `/reservas/{id}` |
| O receptor cancela | doador | `/doacoes/{id}` |
| O receptor confirma o recebimento | doador | `/doacoes/{id}` |
| A doação expira | doador e quem tinha pedido | `/doacoes/{id}` ou `/reservas/{id}` |
| O doador cancela a doação | quem tinha pedido | `/reservas/{id}` |

Um par doação e pedido já sugerido não gera aviso de novo. O tipo `MENSAGEM` existe, mas as mensagens do bate-papo ainda não geram notificação: elas têm o próprio contador de não lidas. Se gravar a notificação falhar, o erro vai para o log e a ação que a gerou continua normalmente.

### Compartilhar no WhatsApp

O botão "Compartilhar" (detalhe da doação e do pedido, telas de publicado) usa o compartilhamento nativo do celular; no computador, oferece "Enviar no WhatsApp" (`wa.me`) e "Copiar link". O texto tem tom acolhedor e leva só o título, o bairro e a cidade.

O link compartilhado é `/api/compartilhar/doacoes/{id}` ou `/api/compartilhar/pedidos/{id}`: uma página HTML pública com as tags Open Graph (título, descrição e primeira foto), que é o que o WhatsApp lê para montar a prévia. Quem abre o link é levado na hora para `/doacoes/{id}` ou `/pedidos/{id}` no front-end.

- A prévia nunca mostra quem doa nem quem pediu (RNF03).
- Doação que não está disponível nem reservada, rascunho, pedido encerrado ou id inexistente recebem uma prévia neutra, sem título nem foto.
- Os endereços absolutos usam `APP_URL` (`doapp.url-app`). Em produção, o front-end e a API precisam responder no mesmo domínio para `/api/...`, como já acontece com o proxy do Vite.

### App instalável e avisos no celular (push)

O front-end é um PWA: tem manifesto (`public/manifest.webmanifest`), ícones (`public/icons/`) e um service worker (`public/sw.js`), então dá para instalar o Doapp na tela inicial do celular. Na tela da conta, a seção "Avisos no celular" liga e desliga as notificações neste aparelho (e mostra "Instalar o Doapp na tela inicial" quando o navegador permite).

As notificações usam **Web Push com chaves VAPID**, sem serviço pago. A API cifra cada aviso (RFC 8291, `aes128gcm`) e assina o pedido (RFC 8292) só com a biblioteca padrão do Java; o teste `CriptografiaPushTest` confere a cifra contra o exemplo da própria RFC.

- Toda notificação que já existe (pedido do item, reserva confirmada, doação compatível, prazo, entrega) também vai para o celular, e cada mensagem nova do bate-papo também. Se a pessoa já está com aquela tela aberta, o service worker não mostra o aviso.
- `GET /api/push/chave` (público) devolve a chave pública; `POST /api/push/inscricoes` recebe o `PushSubscription` do navegador; `DELETE /api/push/inscricoes?endpoint=...` remove. Só são aceitos endereços `https` dos serviços de push conhecidos (Google, Mozilla, Microsoft e Apple).
- Inscrições que o serviço de push dá como vencidas (`404`/`410`) são apagadas sozinhas. Ao sair da conta, o aparelho deixa de receber os avisos dela.
- O pedido de permissão só aparece depois do toque na chave. Em navegadores sem suporte, a seção explica o que fazer e nada mais muda.

| Variável | Uso |
|---|---|
| `PUSH_CHAVE_PUBLICA`, `PUSH_CHAVE_PRIVADA` | Par de chaves VAPID (P-256, base64url). Sem elas, o push fica desligado. Gere com `npx web-push generate-vapid-keys`. O perfil `dev` já traz um par só para desenvolvimento |
| `PUSH_ASSUNTO` | Contato do servidor para os serviços de push (o padrão é `mailto:contato@doapp.com.br`) |

As notificações push exigem `https` (ou `localhost`).

### Bate-papo

Doador e receptor combinam a entrega pelo bate-papo, sem trocar contatos. Cada conversa é sobre um item (uma doação ou um pedido) e tem duas pessoas: o **autor**, dono do item, e o **interessado**. Há uma conversa por item e interessado (índice único), então tocar em "conversar" de novo abre a mesma.

- Quem começa: o interessado, pela doação (se ela estiver disponível ou reservada para ele) ou pelo pedido aberto; e doador ou receptor, pelo pedido de reserva (`reservaId`), que passa a guardar o `conversaId`. Pedido de reserva encerrado só reabre a conversa que já existia.
- Só os dois participantes enxergam a conversa; para os demais, ela não existe (404). Da outra pessoa vai só o nome público (primeiro nome ou nome da instituição), nunca o id nem os contatos (RNF03).
- **Tempo real:** o front-end abre um WebSocket com STOMP em `/api/ws` (o proxy do Vite já repassa) e se identifica no `CONNECT` com o mesmo JWT da API (`Authorization: Bearer ...`). Sem token válido, a conexão é recusada. Cada pessoa só pode assinar a própria fila, `/user/queue/bate-papo`, e o cliente não envia nada pelo socket: as mensagens continuam indo por `POST /api/conversas/{id}/mensagens`.
- Eventos da fila: `MENSAGEM` (mensagem nova, já no ponto de vista de quem recebe) e `LEITURA` (a outra pessoa leu as suas mensagens, para o "Vista" aparecer na hora). A conversa junta as mensagens pelo `id`, então nada se repete depois de uma reconexão.
- A consulta periódica continua como reserva: com o socket conectado, a cada 30 s na conversa aberta e 60 s na lista e nas não lidas; sem ele, volta a 4 s, 10 s e 20 s. A reconexão é automática a cada 5 s.
- As mensagens ficam na coleção `mensagens`; a conversa guarda uma cópia da última (`ultimaMensagem`) para a lista não precisar ler todas. Uma mensagem fica `lida` quando o destinatário abre a conversa.
- Toda conversa começa com um aviso de segurança, e as dicas completas ficam em `/dicas-de-seguranca` (link no menu).

### Formato dos erros

Qualquer erro da API volta no mesmo formato, para o front-end mostrar a mensagem ao usuário e marcar os campos inválidos:

```json
{
  "status": 400,
  "erro": "Bad Request",
  "mensagem": "Confira os campos destacados e tente de novo.",
  "campos": [{ "campo": "titulo", "mensagem": "não deve estar em branco" }]
}
```

| Status | Quando |
|---|---|
| 400 | Dados inválidos (validação do `@Valid` ou regra do serviço) |
| 401 | Precisa estar logado |
| 403 | O usuário não é dono do documento |
| 404 | Recurso ou endereço inexistente |
| 405 | Método HTTP que o endereço não aceita |
| 409 | Conflito, como e-mail já cadastrado |
| 429 | Tentativas demais em pouco tempo (veja "Limites contra força bruta") |
| 413 | Arquivo enviado acima do tamanho permitido |
| 500 | Erro inesperado (sem detalhes técnicos na resposta) |

Para devolver esses erros a partir de um service, lance `DadosInvalidosException` (com os campos), `RecursoNaoEncontradoException`, `AcessoNegadoException`, `ConflitoException`, `ArquivoMuitoGrandeException` ou `NaoAutenticadoException` (pacote `exception`).

### Como os outros pacotes usam esta base

- **Quem está logado:** `controleAcessoService.idUsuarioAtual()` devolve o id do usuário (o `sub` do token) ou lança 401.
- **Doações, solicitações e conta (#12, #13, #14):** antes de alterar um documento, chamar `controleAcessoService.garantirDono(donoId)`. Ele devolve 401 se não houver login e 403 se o usuário não for o dono (F46).
- **Rotas novas:** um `GET` com dados pessoais precisa de uma regra `authenticated()` no `SecurityConfig`, antes da regra que deixa os `GET`s públicos. Nos `@WebMvcTest` que importam o `SecurityConfig`, adicione `@MockitoBean TokenRevogadoRepository`.
- **Categorias:** use `CategoriaService.buscar(id)` para validar a categoria de uma doação ou solicitação.
