# Código do projeto

Esta pasta reúne todo o código-fonte do Doapp. O projeto é organizado como um monorepo, com o front-end e o back-end separados em pastas próprias.

| Pasta | Tecnologia | Descrição |
|---|---|---|
| [`frontend`](frontend) | React | Interface web usada por doadores, receptores e instituições |
| [`backend`](backend) | Spring Boot | API REST com as regras de negócio e o acesso ao banco de dados |

O front-end se comunica com o back-end por meio de requisições HTTP à API.

## Estrutura prevista

```
Codigo/
├── frontend/
│   └── src/
│       ├── assets/       imagens e ícones
│       ├── components/   componentes reutilizáveis
│       ├── pages/        telas da aplicação
│       ├── services/     chamadas à API do back-end
│       ├── hooks/
│       ├── contexts/
│       └── routes/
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

### Testes da API

```bash
cd backend
./mvnw test
```

Os testes não precisam de banco de dados.

## API

### Endpoints disponíveis

| Método | Caminho | Acesso | Descrição |
|---|---|---|---|
| GET | `/api/categorias` | público | Lista as categorias em ordem alfabética |
| GET | `/actuator/health` | público | Saúde da API (usado no deploy) |

Toda leitura (`GET /api/**`) é pública. Criar, editar ou excluir exige usuário autenticado.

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
| 400 | Dados inválidos (validação do `@Valid`) |
| 401 | Precisa estar logado |
| 403 | O usuário não é dono do documento |
| 404 | Recurso ou endereço inexistente |
| 409 | Conflito, como e-mail já cadastrado |
| 500 | Erro inesperado (sem detalhes técnicos na resposta) |

Para devolver esses erros a partir de um service, lance `RecursoNaoEncontradoException`, `AcessoNegadoException`, `ConflitoException` ou `NaoAutenticadoException` (pacote `exception`).

### Como os outros pacotes usam esta base

- **Autenticação (#11):** registrar o filtro de JWT em `config/SecurityConfig` com `http.addFilterBefore(...)`, colocando o id do usuário como nome da `Authentication`. O `PasswordEncoder` (BCrypt) já está disponível para injeção. No front, chamar `definirToken(token)` de `src/services/api.ts` depois do login.
- **Doações, solicitações e conta (#12, #13, #14):** antes de alterar um documento, chamar `controleAcessoService.garantirDono(donoId)`. Ele devolve 401 se não houver login e 403 se o usuário não for o dono (F46).
- **Categorias:** use `CategoriaService.buscar(id)` para validar a categoria de uma doação ou solicitação.
