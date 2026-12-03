# Financy Frontend

Base criada com o template `react-ts` do Vite, sem metaframework.
React, TypeScript, Tailwind CSS 4, Apollo Client/GraphQL, Zustand,
React Router e Lucide React.
ESLint e Prettier seguem a configuração do projeto de referência.

## Executar

Use Node.js 24 LTS e npm.

```sh
npm install
cp .env.example .env
npm run dev
```

Com o backend rodando na porta 4000, deixe `VITE_BACKEND_URL` vazia:
o Vite encaminha `/graphql` para `http://localhost:4000` durante o desenvolvimento.
Para outro servidor, preencha a variável com a URL completa do endpoint GraphQL.
Em produção, configure a variável no build ou encaminhe `/graphql` no servidor de hospedagem.

## Estrutura

```text
src/
  assets/                  # Logo e Logo_Icon exportados do Figma como SVG
  components/              # Componentes do Style Guide
    ui/                    # Primitivos shadcn/ui (Base UI)
  lib/graphql/
    apollo.ts              # Cliente GraphQL
    mutations/
    queries/
  pages/Auth/              # Login, Cadastro e composição compartilhada
  pages/Dashboard/         # Resumo financeiro, transações recentes e categorias
  pages/Categories/        # Indicadores e grid de categorias
  pages/Transactions/      # Filtros, tabela e paginação de transações
  pages/Profile.tsx        # Consulta e edição do perfil
  stores/auth.ts           # Sessão e ações de autenticação com Zustand
  types/auth.ts            # Contrato das mutations e usuário
  App.tsx                  # Rotas públicas e sessão autenticada
  index.css                # Tailwind, paleta e fonte Inter local
  main.tsx                 # StrictMode e ApolloProvider
```

O alias `@/` aponta para `src/` no Vite e no TypeScript.
Não há Theme Provider.

## Autenticação

- `/login`: e-mail, senha, mostrar/ocultar senha e “Lembrar-me”.
- `/signup`: nome completo, e-mail e senha com no mínimo 8 caracteres.
- `/`: Dashboard com resumo financeiro, transações recentes e categorias.
- `/profile`: exige sessão; consulta os dados, altera o nome e permite sair da conta.
- `/categories`: exige sessão; indicadores e listagem das categorias.
- `/transactions`: exige sessão; filtros, listagem paginada e exclusão de transações.

As rotas privadas compartilham `ProtectedRoute` e `Layout`, com um `Header`
de 69px. O Header ocupa toda a largura da tela. O conteúdo das páginas é
centralizado e limitado a 1184px, com margens laterais mínimas de 48px no
desktop e 16px no mobile, definidas no `Layout` compartilhado.
Acesso sem sessão redireciona para `/login`, preservando o destino
para o retorno após autenticação. Respostas `Unauthorized`, `UNAUTHENTICATED`
e HTTP 401 encerram a sessão e redirecionam para o login.

O perfil usa `getUser` e `updateUser` do backend. O nome salvo é sincronizado
com a store persistida, o cache GraphQL e as iniciais dos avatares. O e-mail
é somente leitura. O cartão tem largura máxima de 448px e padding de 32px.
O avatar do Header abre o perfil. Os links Transações e Categorias abrem
`/transactions` e `/categories`.

## Transações

`Transactions` usa a paginação do backend (`items`, `page`, `pageSize`,
`totalCount`, `totalPages`), com 10 itens por página. A busca por descrição
tem debounce de 300ms; tipo, categoria e período são enviados ao servidor.
Qualquer alteração de filtro retorna à primeira página.

O período inicial é o mês atual em UTC. O seletor oferece os últimos 36 meses
e “Todos os períodos” para consultar todo o histórico. `CategoryOptions`
carrega as categorias do filtro independentemente da consulta da tabela.
Controles de paginação são limitados às páginas existentes e usam reticências
quando necessário. A tabela pode ser rolada horizontalmente em telas menores.

O título começa 48px abaixo do Header, com 32px até os filtros e outros 32px
até a tabela. Os filtros e o rodapé usam padding de 24px. “Nova transação”
abre `TransactionModal`; editar usa o mesmo formulário preenchido com os dados
da linha. Após salvar, a listagem retorna à primeira página e mantém os filtros.

`DeleteConfirmation` é compartilhado entre a tabela e os cards de categoria.
O foco inicial fica em Cancelar; a requisição só acontece após confirmar.
Durante a exclusão, os botões e o fechamento ficam bloqueados; erros mantêm
o modal aberto para nova tentativa. Excluir uma categoria preserva suas
transações, deixando-as sem categoria (`onDelete: SetNull` no backend).
Após sucesso, as consultas financeiras são invalidadas e atualizadas.
Ao apagar o único item da última página, a tabela retorna à página anterior.

## Categorias

A operação `Categories` consulta as categorias, suas descrições e contagens,
além de `getTransactions.totalCount` para o total geral, incluindo transações sem categoria.
A categoria mais utilizada considera a maior contagem de itens; em caso de empate,
usa a ordem alfabética. Sem categorias utilizadas, o indicador mostra “Nenhuma”.
O grid exibe todas as categorias em ordem alfabética, com até quatro colunas.

O título começa 48px abaixo do Header. Há 32px entre o cabeçalho da página e os
indicadores e mais 32px até a listagem. Os cards usam padding de 24px e o grid
de categorias tem gap de 16px. O limite de conteúdo continua em 1184px.

“Nova categoria” e editar abrem `CategoryModal`, compartilhando o formulário.
Excluir usa a confirmação compartilhada com Transações. “Gerenciar” no Dashboard navega
para a tela de categorias. Contas sem dados mostram indicadores zerados e lista vazia.

## Dashboard

O Dashboard consulta `getTransactionsSummary`, `getTransactions` e `getCategories`
em uma única operação `Dashboard`. Os cards exibem diretamente `balance`,
`monthlyIncome` e `monthlyExpense` retornados pelo backend. Sem informar mês e
ano, o resumo usa o mês atual em UTC no servidor, com saldo de todo o histórico.
O frontend não recalcula os totais nem percorre o histórico de transações.
`getTransactions` solicita somente a primeira página de cinco itens para a lista
de transações recentes. Valores são formatados em reais e datas em `dd/MM/aa`.

A tela mostra as cinco transações mais recentes e até cinco categorias na ordem
retornada pelo backend. Contagens e valores por categoria vêm dos campos
`transactionsCount` e `totalAmount`, que agregam todo o histórico da categoria.
Transações sem categoria e metadados de ícones/cores desconhecidos têm fallback.

Os cards superiores usam padding de 24px e gap interno de 16px; os blocos
inferiores usam padding de 20px. O conteúdo começa 48px abaixo do Header,
com 24px entre as linhas e entre os cards. Em telas menores, os blocos se empilham.
No desktop, cada linha de transação tem 80px de altura e 20px de padding
horizontal, com conteúdo centralizado na vertical. A descrição e a data têm
2px de distância e a coluna de categoria tem 160px de largura.

“Nova transação” abre o mesmo modal disponível na tela de Transações.
“Ver todas” abre Transações e “Gerenciar” abre Categorias.
Nenhum dado demonstrativo é exibido
na aplicação: uma conta sem registros mostra totais zerados e listas vazias.

## Modais e formulários

`Modal` usa Dialog do Base UI, com fundo preto a 20%, largura máxima de 448px,
padding de 24px e rolagem interna em telas menores. Os formulários e a confirmação
de exclusão compartilham a mesma estrutura. Fecham pelo X, clique fora ou Escape,
com contenção do foco e retorno ao acionador. Durante uma requisição, os controles
e o fechamento ficam bloqueados para evitar envio duplicado.

`TransactionModal` usa `createTransaction` ou `updateTransaction`. O valor tem
máscara em reais, é enviado como número e deve ser maior que zero. A data é enviada
em UTC, preservando o dia selecionado. O tipo inicial é Despesa; categoria é opcional.
Na edição, selecionar “Sem categoria” envia `categoryId: null`. A criação usa uma
chave de idempotência reaproveitada em novas tentativas do mesmo payload.

`CategoryModal` usa `createCategory` ou `updateCategory`. Título é obrigatório,
descrição é opcional, e o usuário escolhe um dos 16 ícones e uma das 7 cores do print.
A edição preserva as seleções atuais. Os ícones ficam em `lib/category-icons.ts`
para que as mesmas opções apareçam nos cards, indicadores e transações.

Sucessos atualizam as consultas financeiras, incluindo `getTransactionsSummary`.
Erros mantêm os valores do formulário para nova tentativa. Cancelar descarta o rascunho.

As telas seguem a página Projeto do Figma e os prints fornecidos. A organização
segue o frontend de referência em `tech-developer/expansao-de-habilidades/graphql`:
mutations em `lib/graphql/mutations`, ações na store e telas em `pages/Auth`.
Os formulários usam os componentes do Style Guide já existentes.

`login` e `register` usam os inputs de `backend/schema.graphql`. O Apollo envia
o **token de acesso** em `Authorization: Bearer ...`, separadamente do refresh token.
Sem “Lembrar-me”, a sessão fica no `sessionStorage`; com a opção marcada,
fica no `localStorage`. Senhas não são persistidas. Sair remove a sessão e limpa
o cache do Apollo. Sessões expiradas retornam ao login.

O backend emite acesso de 15 minutos e refresh token de 1 dia, mas ainda não
oferece uma mutation de renovação. Por isso, “Lembrar-me” preserva a sessão entre
aberturas do navegador apenas enquanto o token de acesso estiver válido.
“Recuperar senha” informa a indisponibilidade, pois o backend ainda não expõe
essa operação. Os erros conhecidos de autenticação são apresentados em português.

## Estilos e assets

Fonte e cores foram extraídas do [Style Guide do Financy](https://www.figma.com/design/EDjo2IJA1TkxKl3nHEuuWn/Financy--Community-?node-id=3-377).
A fonte Inter Variable é servida localmente pelo pacote `@fontsource-variable/inter`.
Os títulos do documento Figma usam uma fonte de documentação distinta; a fonte
indicada para o produto é Inter. O token `grau-500` do guia foi normalizado para
`gray-500`, preservando `#6B7280`.

Use as cores como utilitários Tailwind, por exemplo `bg-brand-base`,
`text-danger` e `border-gray-200`. Os ícones devem ser importados de `lucide-react`.
Os vetores originais estão em `src/assets/logo.svg` (134 × 32) e
`src/assets/logo-icon.svg` (40 × 40).

## Verificação

```sh
npm run typecheck
npm run lint
npm run build
npx prettier --check .
```

`npm run format` aplica a formatação. `npm run preview` serve o build de produção.

## Componentes do Style Guide

Importe de `@/components/<nome-do-arquivo>`:

| Componente       | Arquivo           | Variantes e props principais                                                                      |
| ---------------- | ----------------- | ------------------------------------------------------------------------------------------------- |
| Input            | input             | `label`, `helper`, `error`, `disabled`, `leftIcon`, `rightIcon`; `variant="select"` com `options` |
| LabelButton      | label-button      | `variant="solid"/"outline"`, `size="md"/"sm"`, `icon`, `disabled`                                 |
| IconButton       | icon-button       | `variant="outline"/"danger"`, `icon` e `aria-label` obrigatórios, `disabled`                      |
| Link             | link              | `href`, `leftIcon`, `rightIcon`                                                                   |
| PaginationButton | pagination-button | `isActive`, `disabled`, conteúdo e eventos de botão                                               |
| Tag              | tag               | `category="gray"/"blue"/"purple"/"pink"/"red"/"orange"/"yellow"/"green"`                          |
| Type             | type              | `category="green"` (Entrada) ou `"red"` (Saída)                                                   |

Foco e hover são estados reais do navegador. Campos aceitam valores controlados
ou `defaultValue`; o Select aceita `onValueChange`. Ícones opcionais recebem o
componente importado de `lucide-react`. Os componentes preservam `ref` e props
HTML nos elementos correspondentes. O Input aceita `leftAdornment` para prefixos
como “R$”, e `rightAction` para
um controle interativo à direita, como o botão de mostrar/ocultar senha.

### Testes no navegador

```sh
npx playwright install chromium
npm run test:ui
```

As fixtures estão em `tests/fixtures` e não fazem parte das telas da aplicação.
Com o Vite em execução, abra `/tests/fixtures/index.html?component=input`
(também: `label-button`, `icon-button`, `link`, `pagination-button`, `tag`, `type`).
O Playwright usa a porta 5174; para usar um Chromium já instalado, defina
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.
Para testar contra o frontend já em execução, defina
`PLAYWRIGHT_BASE_URL=http://localhost:5173`; assim o Playwright não inicia outro Vite.

`tests/auth.spec.ts` valida layout desktop, adaptação mobile, navegação,
visibilidade de senha, validação, mutations, erros, persistência, expiração e logout.
As respostas GraphQL nesses testes são simuladas para execução independente do backend.

`tests/profile.spec.ts` cobre proteção e retorno à rota de origem, Header,
layout e edição do perfil, validação, carregamento e novas tentativas,
sessão rejeitada pelo servidor, expiração, logout e adaptação mobile.

`tests/dashboard.spec.ts` cobre os espaçamentos, dados da API, ordenação e limite
das transações recentes, valores do resumo retornado pelo backend,
carregamento, erro e nova tentativa, estados vazios, fallbacks e responsividade.

`tests/categories.spec.ts` cobre navegação protegida, indicadores, ordenação,
contagens, descrições, espaçamentos, carregamento, recuperação de erros,
estados vazios e layout em mobile, tablet e 4K.

`tests/transactions.spec.ts` cobre paginação do servidor, filtros combinados,
busca, confirmação e cancelamento de exclusão, foco, erros e novas tentativas,
prevenção de duplicações, exclusão do último item da página, reutilização da
confirmação em categorias e preservação das transações. O teste de Dashboard
também garante que os totais vêm do resumo da API, independentemente dos valores
da lista recente, e que apenas uma página de cinco transações é solicitada.

`tests/modals.spec.ts` cobre criação e edição com payloads GraphQL, seleção de
ícone/cor, máscara monetária, validação, idempotência, erros e novas tentativas,
atualização das telas, fechamento por X/clique fora/Escape, foco e layout mobile.
