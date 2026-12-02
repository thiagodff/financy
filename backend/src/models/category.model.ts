import { Field, Float, GraphQLISODateTime, ID, Int, ObjectType } from "type-graphql"
import { TransactionModel } from "./transaction.model"
import { UserModel } from "./user.model"

@ObjectType()
export class CategoryModel {
  @Field(() => ID)
  id!: string

  @Field(() => String)
  title!: string

  @Field(() => String, { nullable: true })
  description?: string | null

  @Field(() => String)
  icon!: string

  @Field(() => String)
  color!: string

  @Field(() => String)
  userId!: string

  @Field(() => UserModel, { nullable: true })
  user?: UserModel

  @Field(() => [TransactionModel], { nullable: true })
  transactions?: TransactionModel[]

  @Field(() => Int, { nullable: true })
  transactionsCount?: number

  @Field(() => Float, { nullable: true })
  totalAmount?: number

  @Field(() => GraphQLISODateTime)
  createdAt!: Date

  @Field(() => GraphQLISODateTime)
  updatedAt!: Date
}
