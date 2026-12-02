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
  components/ui/           # Reservado para componentes futuros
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
Não há componentes de interface nem Theme Provider neste setup.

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
