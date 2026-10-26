# Front-end do Doapp

Aplicação web do Doapp, feita com React 19, TypeScript, Vite e Tailwind CSS 4.

## Como rodar

Pré-requisito: Node.js 22.

```bash
npm ci
npm run dev
```

O site abre em http://localhost:5173. As chamadas para `/api` são encaminhadas para a API Spring Boot em `http://localhost:8080`, então suba a API antes (veja o [README da pasta Codigo](../README.md)). Sem a API, a página mostra uma mensagem de erro no lugar dos dados.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Confere os tipos e gera a versão de produção em `dist/` |
| `npm run lint` | Verifica o código com o ESLint |
| `npm run preview` | Serve localmente a versão gerada pelo build |

## Estrutura

```
src/
├── main.tsx              ponto de entrada
├── App.tsx               página inicial (provisória)
├── global.css            Tailwind e estilos globais
├── services/
│   ├── api.ts            cliente HTTP único para a API
│   └── categorias.ts     chamadas de categorias
├── hooks/
│   └── useCategorias.ts  carrega as categorias com estado de carregamento e erro
├── components/           componentes reutilizáveis
└── assets/               imagens e ícones
```

Use o alias `@/` para importar a partir de `src/`, por exemplo `import { api } from '@/services/api'`.

## Falando com a API

Toda chamada à API passa pela função `api` de `src/services/api.ts`:

```ts
import { api, ApiError } from '@/services/api';

try {
  const doacao = await api<Doacao>('/doacoes', { method: 'POST', body: dados });
} catch (e) {
  if (e instanceof ApiError) {
    e.message;                  // mensagem para mostrar ao usuário
    e.erroDoCampo('titulo');    // mensagem de um campo específico, para mostrar junto ao input
  }
}
```

- O corpo é enviado como JSON e a resposta já volta convertida.
- Erros da API viram `ApiError` com a mensagem e os campos inválidos, no formato padronizado do back-end.
- Depois do login, chame `definirToken(token)` para que as próximas chamadas levem o cabeçalho `Authorization`.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `VITE_API_URL` | Endereço da API em produção (ex.: `https://api.doapp.com`). Em desenvolvimento fica vazia e o proxy do Vite cuida disso. |
| `VITE_API_PROXY` | Destino do proxy `/api` no servidor de desenvolvimento. Padrão `http://localhost:8080`; no Docker Compose aponta para o serviço `backend`. |
