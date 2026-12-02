# Frontend setup

## Problem Statement

Criar `frontend/` com a estrutura principal do projeto GraphQL de referência e identidade visual do Financy, sem implementar telas.

## Out of Scope

Componentes de interface, Theme Provider, autenticação, rotas, operações GraphQL, estado de negócio e mudanças no backend.

## Assumptions & Open Questions

| Assumption | Chosen default | Rationale |
| --- | --- | --- |
| Vite sem framework | Template React/TypeScript sem metaframework | React foi solicitado explicitamente |
| GraphQL | Apollo Client e RxJS | Mesmo cliente da referência; RxJS é dependência exigida pelo Apollo |
| Fonte | Inter Variable via Fontsource | Inter é a fonte indicada no Style Guide e fica disponível localmente |
| Backend URL | Endpoint GraphQL completo; fallback /graphql | Setup inicia com variável vazia, sem chamadas automáticas |
| Ferramentas | ESLint e Prettier | Mantêm as configurações principais da referência |

Open questions: none.

## User Stories

Como desenvolvedor, quero uma base compilável para iniciar as telas do Financy depois.

Acceptance Criteria:
1. WHEN npm run build, npm run typecheck and npm run lint execute, the frontend SHALL pass with React, TypeScript, Vite, GraphQL, Tailwind CSS and Lucide installed.
2. The frontend SHALL preserve assets, components/ui, lib/graphql/queries, lib/graphql/mutations, pages, stores and types folders and configure the @/ alias.
3. The frontend SHALL expose all 35 product palette colors from the Figma Style Guide in src/index.css and load Inter locally; gray-500 SHALL normalize the guide typo grau-500 to #6B7280.
4. The frontend SHALL contain the original Logo and Logo_Icon vectors as local SVG assets with dimensions 134x32 and 40x40.
5. The frontend SHALL provide .env.example containing VITE_BACKEND_URL= and configure Apollo with that endpoint or /graphql when empty.
6. WHEN the app loads, the frontend SHALL render an empty root without interface components or Theme Provider.

## Requirement Traceability

| ID | Requirement | Status |
| --- | --- | --- |
| SETUP-01 | Dependencies and build tools | verified |
| SETUP-02 | Folders and alias | verified |
| SETUP-03 | Figma colors and typography | verified |
| SETUP-04 | Two original vectors | verified |
| SETUP-05 | Environment and Apollo | verified |
| SETUP-06 | Empty app | verified |

## Execution Plan

1. Criar o setup base em frontend/ (configs, src, assets, env, README, lockfile). Verificar build, tipos, lint e formatação; revisar estrutura, paleta e SVGs. Commit: build(frontend): scaffold financy frontend.

Configuração reversível: sem testes unitários novos. A verificação usa compilador, linter, bundler, inspeção de assets e requisições HTTP locais.

## Implementation evidence

Setup implementado. Gates aprovados: npm run build, npm run typecheck, npm run lint e npx prettier --check . (exit 0). Vite iniciou em 118ms; HTTP 200 para HTML, main.tsx, index.css e os dois SVGs. Assets XML válidos, dimensões 134x32 e 40x40. Dependências auditadas sem vulnerabilidades.

| Criterion | Evidence | Verification |
| --- | --- | --- |
| SETUP-01 | frontend/package.json:6 | Build, lint, typecheck e Prettier exit 0 |
| SETUP-02 | frontend/vite.config.ts:11 | Alias compilado no main; pastas rastreáveis com .gitkeep |
| SETUP-03 | frontend/src/index.css:6 | 35 cores transcritas do guia e Inter importada |
| SETUP-04 | frontend/src/assets/logo.svg:1; frontend/src/assets/logo-icon.svg:1 | XML parseado e dimensões conferidas |
| SETUP-05 | frontend/src/lib/graphql/apollo.ts:5 | URL lida da env; exemplo vazio presente |
| SETUP-06 | frontend/src/App.tsx:2 | Retorno null, sem componentes de interface |

Nenhum teste unitário foi adicionado ou alterado: setup de configuração sem lógica de negócio. Verificação independente pendente após o commit.
