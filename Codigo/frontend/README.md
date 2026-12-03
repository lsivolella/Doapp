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
| `npm test` | Roda os testes (Vitest + Testing Library) e fica observando mudanças; `npx vitest run` roda uma vez só |
| `npm run preview` | Serve localmente a versão gerada pelo build |

## Estrutura

```
src/
├── main.tsx              ponto de entrada (roteador de dados do React Router)
├── App.tsx               rotas
├── global.css            Tailwind, tokens do tema e escala de texto
├── components/           componentes reutilizáveis (botões, campos, cartões, diálogo, etapas…)
├── features/
│   ├── cadastro-doacao/  assistente de cadastro de doação: estado, validação, etapas e aviso de saída
│   ├── solicitacao/      assistente de pedido (cadastro e edição), cartão, selo de urgência e cancelamento
│   └── …                 autenticacao, bate-papo, categoria, combinacao, compartilhar, conta, doacao,
│                         instituicao, minhas-doacoes, notificacoes, perfil, push e reserva
├── pages/                telas ligadas às rotas
├── layouts/              moldura das páginas (cabeçalho)
├── services/             chamadas à API e a serviços externos
├── hooks/                hooks compartilhados (categorias, geolocalização)
├── types/                tipos dos dados da API
├── config/               limites e regras (espelham o application.yml da API)
├── theme/                temas e tokens de cor
├── utils/                funções auxiliares (datas)
└── test/                 preparação dos testes
```

## Rotas

Rotas públicas (qualquer pessoa abre):

| Rota | Tela |
|---|---|
| `/` | Início: doações recentes, pedidos com os urgentes primeiro e convite para entrar |
| `/buscar?q=` | Busca por palavra, com filtros de categoria, cidade e urgência |
| `/doacoes/:id` | Detalhe da doação, com fotos, selo de instituição verificada e "Pedir item" |
| `/pedidos/:id` | Detalhe do pedido; o dono vê editar e cancelar |
| `/dicas-de-seguranca` | Dicas para a entrega |
| `/entrar`, `/criar-conta` | Login e cadastro de pessoa ou instituição |
| `/esqueci-senha`, `/redefinir-senha` | Recuperação de senha por e-mail |

Rotas protegidas (exigem conta, dentro de `<RotaProtegida />`):

| Rota | Tela |
|---|---|
| `/adicionar` | Escolha entre cadastrar um item ou um pedido; com um rascunho de doação, mostra "Continuar rascunho" |
| `/adicionar/item/:id?` | Cadastro de item em 4 etapas (Fotos, Detalhes, Entrega e Revisar), com rascunho (`?etapa=N`) |
| `/adicionar/item/:id/publicado` | Confirmação depois de publicar, com os próximos passos e o botão de compartilhar |
| `/adicionar/pedido` | Cadastro de pedido em 3 etapas (obrigatórios: título, categoria, urgência, bairro e cidade) |
| `/adicionar/pedido/:id/publicado` | Confirmação depois de publicar o pedido |
| `/pedidos/:id/editar` | Edição de um pedido aberto, só para o dono |
| `/doacoes/:id/editar` | Edição de uma doação disponível, só para o dono |
| `/minhas-doacoes` | Doações nas abas No ar, Em andamento, Concluídas e Rascunhos (`?aba=`) |
| `/itens-excluidos` | Doações e pedidos excluídos, com a opção de reativar |
| `/reservas/:id` | Linha do tempo da reserva; o receptor vê o QR code e o código de entrega |
| `/reservas/:id/entregar` | O doador confirma a entrega lendo o QR code ou digitando o código de 6 dígitos |
| `/sugestoes` | Doações sugeridas para os pedidos abertos (match) |
| `/bate-papo`, `/bate-papo/:id` | Lista de conversas e conversa em tempo real |
| `/voce` | Perfil com contadores e as abas Doando, Doados, Pedindo e Recebidos (`?aba=`) |
| `/notificacoes` | Central de notificações, agrupada em Hoje, Esta semana e Anteriores |
| `/menu`, `/conta` | Menu da conta e dados da conta (senha, avisos no celular e exclusão) |

`/theme` mostra os tokens do tema, para conferência visual. Qualquer outra rota abre a página "não encontrada".

### Cabeçalho e navegação

O `AppHeader` segue o "Header desktop" do Figma, com os ícones do [Lucide](https://lucide.dev/icons/):

- **Visitantes:** só o logo e a busca. O convite para entrar fica no cartão da Home.
- **Quem entrou, a partir de 1024 px:** logo, busca, navegação (Início, Bate-papo, Adicionar, Você, Menu) e os atalhos de localização e notificações.
- **Quem entrou, abaixo de 1024 px:** a navegação vai para uma barra fixa embaixo da tela (`NavegacaoInferior`), como no wireframe mobile, e o logo some abaixo de 640 px. O sino de notificações continua no cabeçalho.
- **Sino:** mostra quantas notificações não foram lidas. O total vem do `NotificacoesProvider`, que atualiza ao trocar de página e a cada minuto.
- **Itens da navegação:** ficam em `components/AppHeader/navegacao.ts`.
- **"Pular para o conteúdo":** o link aparece ao apertar Tab no começo da página.

O rascunho é salvo ao avançar de etapa e no botão "Salvar rascunho"; o cabeçalho mostra há quanto tempo foi salvo. Sair do cadastro com um rascunho (botão de voltar, menu, voltar do navegador) pergunta se ele deve ser descartado. Isso usa o `useBlocker`, que só funciona com o roteador de dados criado em `main.tsx`.

## Serviços externos

O campo de bairro do cadastro de conta sugere bairros enquanto a pessoa digita usando o [Photon](https://photon.komoot.io), também com dados do OpenStreetMap (o Nominatim não permite autocompletar). Sem acesso a ele, o campo avisa e não deixa concluir o cadastro. O botão "Usar minha localização" do mesmo campo faz como a etapa de localização da doação: pede a posição ao navegador e pergunta o bairro ao Nominatim (`localDasCoordenadas`, que também traz a UF). A posição exata não é guardada nem enviada à API.

A etapa de localização usa o [Nominatim](https://nominatim.org/) para converter a localização atual em bairro e cidade e achar o bairro no mapa, e os mapas do [OpenStreetMap](https://www.openstreetmap.org/) com o Leaflet. O Nominatim aceita no máximo uma consulta por segundo, por isso a busca espera a pessoa parar de digitar. Sem acesso a eles, o cadastro continua funcionando; só o mapa e o preenchimento automático ficam indisponíveis.

Use o alias `@/` para importar a partir de `src/`, por exemplo `import { api } from '@/services/api'`.

O campo **CEP** (cadastro de conta, tela da conta, localização da doação e do pedido) consulta a [BrasilAPI](https://brasilapi.com.br/docs#tag/CEP-V2) (`services/cep.ts`), gratuita e sem chave, e preenche bairro, cidade e UF. A pessoa pode corrigir o que veio. O CEP serve só para o preenchimento: não é guardado nem enviado à API do Doapp (RNF03). Sem acesso à BrasilAPI, o campo avisa e os campos continuam editáveis à mão.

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

- O corpo é enviado como JSON e a resposta já volta convertida. Um `FormData` (envio de arquivos) vai como está.
- Erros da API viram `ApiError` com a mensagem e os campos inválidos, no formato padronizado do back-end.
- O token de login vai sozinho no cabeçalho `Authorization` de toda chamada. Quem cuida disso é o `AutenticacaoProvider` (`src/features/autenticacao`). Um 401 com token encerra a sessão.

## Login e rotas protegidas

- Use `useAutenticacao()` para saber quem está logado (`situacao`, `usuario`) e para chamar `entrar`, `cadastrar` e `sair`.
- Telas que exigem conta ficam dentro de `<Route element={<RotaProtegida />}>` no `App.tsx`. Quem não está logado vai para `/entrar` e volta depois. A API também barra; a rota protegida só evita abrir uma tela que não vai funcionar.
- Testes que renderizam uma rota protegida precisam do `AutenticacaoProvider`. Veja `abrirApp` em `src/features/autenticacao/testes/dados.tsx`.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `VITE_API_URL` | Endereço da API em produção (ex.: `https://api.doapp.com`). Em desenvolvimento fica vazia e o proxy do Vite cuida disso. |
| `VITE_API_PROXY` | Destino do proxy `/api` no servidor de desenvolvimento. Padrão `http://localhost:8080`; no Docker Compose aponta para o serviço `backend`. |
