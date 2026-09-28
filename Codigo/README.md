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

O desenvolvimento começa na Sprint 1. Quando os projetos forem criados, esta seção vai trazer os pré-requisitos e os comandos para rodar o front-end e o back-end localmente.
