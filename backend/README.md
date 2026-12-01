# Backend

Use npm neste diretório para instalar e atualizar as dependências. O
`package-lock.json` registra as versões da instalação. Não reutilize um
`node_modules` criado por pnpm ao executar npm.

```sh
cd backend
npm ci
```

Copie `.env.example` para `.env` e preencha `JWT_SECRET` com um valor aleatório
antes de iniciar o servidor. Aplique as migrações locais com
`npx prisma migrate deploy --config prisma7.config.ts` e inicie com
`npm run dev` após gerar o client Prisma.

Para adicionar pacotes, execute `npm install <pacote>` (ou
`npm install -D <pacote>` para dependências de desenvolvimento) dentro de
`backend`. Instalar na raiz não atualiza o `package.json` do backend.

Mantenha `prisma` e `@prisma/client` na mesma versão ao atualizá-los.

Antes da primeira execução em desenvolvimento, gere o client Prisma:

```sh
npm run prisma:generate
```

Os imports relativos podem omitir a extensão (por exemplo,
`import { UserModel } from "../models/user.model"`). O TypeScript usa
`moduleResolution: "bundler"`, e o tsx resolve esses caminhos em execução.
Por isso, use `npm start` para executar a versão compilada: o comando registra
o tsx com `node --import tsx`. O Node em ESM sem esse suporte exige extensões.
O build mantém `src/` e `prisma/` dentro de `dist/` para preservar os imports
entre as duas pastas.

Para verificar a compilação:

```sh
npm run compile
```
