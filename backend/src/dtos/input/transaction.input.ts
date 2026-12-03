import { Field, Float, GraphQLISODateTime, InputType, Int } from "type-graphql"
import { TransactionType } from "../../models/transaction.model"

@InputType()
export class CreateTransactionInput {
  @Field(() => String)
  description!: string

  @Field(() => TransactionType)
  type!: TransactionType

  @Field(() => Float)
  amount!: number

  @Field(() => GraphQLISODateTime)
  date!: Date

  @Field(() => String, { nullable: true })
  categoryId?: string

  @Field(() => String, { nullable: true })
  idempotencyKey?: string
}

@InputType()
export class UpdateTransactionInput {
  @Field(() => String, { nullable: true })
  description?: string

  @Field(() => TransactionType, { nullable: true })
  type?: TransactionType

  @Field(() => Float, { nullable: true })
  amount?: number

  @Field(() => GraphQLISODateTime, { nullable: true })
  date?: Date

  @Field(() => String, { nullable: true })
  categoryId?: string | null
}

@InputType()
export class ListTransactionsFilterInput {
  @Field(() => String, { nullable: true })
  search?: string

  @Field(() => TransactionType, { nullable: true })
  type?: TransactionType

  @Field(() => String, { nullable: true })
  categoryId?: string

  @Field(() => Int, { nullable: true })
  month?: number

  @Field(() => Int, { nullable: true })
  year?: number

  @Field(() => Int, { nullable: true })
  page?: number

  @Field(() => Int, { nullable: true })
  pageSize?: number
}
