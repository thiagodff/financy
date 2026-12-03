import { Field, Float, Int, ObjectType } from "type-graphql"
import { TransactionModel } from "../../models/transaction.model"

@ObjectType()
export class TransactionsOutput {
  @Field(() => [TransactionModel])
  items!: TransactionModel[]

  @Field(() => Int)
  totalCount!: number

  @Field(() => Int)
  page!: number

  @Field(() => Int)
  pageSize!: number

  @Field(() => Int)
  totalPages!: number
}

@ObjectType()
export class TransactionsSummaryOutput {
  @Field(() => Float)
  balance!: number

  @Field(() => Float)
  monthlyIncome!: number

  @Field(() => Float)
  monthlyExpense!: number
}
