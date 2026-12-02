import 'dotenv/config'
import 'reflect-metadata'
import express from "express"
import { ApolloServer } from "@apollo/server"
import { buildSchema } from "type-graphql"
import cors from "cors"
import { expressMiddleware } from "@as-integrations/express5"
import { buildContext, type GraphqlContext } from "./graphql/context"
import { AuthResolver } from "./resolvers/auth.resolver"
import { CategoryResolver } from "./resolvers/category.resolver"
import { TransactionResolver } from "./resolvers/transaction.resolver"
import { UserResolver } from "./resolvers/user.resolver"

async function bootstrap() {
  const app = express()

  const schema = await buildSchema({
    resolvers: [AuthResolver, UserResolver, CategoryResolver, TransactionResolver],
    validate: false,
    emitSchemaFile: './schema.graphql'
  })

  const server = new ApolloServer<GraphqlContext>({
    schema,
    introspection: true,
  })

  await server.start()

  app.use(cors())

  app.use(
    '/graphql',
    express.json(),
    expressMiddleware(server, { context: buildContext })
  )

  app.listen({
    port: 4000,
  }, () => {
    console.log('Server running on port 4000')
  })
}

bootstrap();
