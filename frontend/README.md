# Financy Frontend

Base criada com o template `react-ts` do Vite, sem metaframework.
React, TypeScript, Tailwind CSS 4, Apollo Client/GraphQL e Lucide React.
ESLint e Prettier seguem a configuração do projeto de referência.

## Executar

Use Node.js 24 LTS e npm.

```sh
npm install
cp .env.example .env
npm run dev
```

Preencha `VITE_BACKEND_URL` com a URL completa do endpoint GraphQL
(por exemplo, `http://localhost:4000/graphql`). Quando vazia, o cliente usa
`/graphql` na mesma origem. Nenhuma requisição é feita até executar uma operação.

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
  pages/
  stores/
  types/
  App.tsx                  # Raiz vazia, sem telas por enquanto
  index.css                # Tailwind, paleta e fonte Inter local
  main.tsx                 # StrictMode e ApolloProvider
```

O alias `@/` aponta para `src/` no Vite e no TypeScript.
Os componentes do Style Guide estão disponíveis sem adicionar telas à aplicação.
Não há Theme Provider.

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
HTML nos elementos correspondentes.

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
