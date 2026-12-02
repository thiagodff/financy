import { Field, Float, GraphQLISODateTime, ID, ObjectType, registerEnumType } from "type-graphql"
import { CategoryModel } from "./category.model"
import { UserModel } from "./user.model"

export enum TransactionType {
  income = 'income',
  expense = 'expense',
}

registerEnumType(TransactionType, {
  name: "TransactionType",
  description: "Type of financial transaction",
})

@ObjectType()
export class TransactionModel {
  @Field(() => ID)
  id!: string

  @Field(() => String)
  description!: string

  @Field(() => TransactionType)
  type!: string

  @Field(() => Float)
  amount!: number

  @Field(() => GraphQLISODateTime)
  date!: Date

  @Field(() => String)
  userId!: string

  @Field(() => String, { nullable: true })
  categoryId?: string | null

  @Field(() => UserModel, { nullable: true })
  user?: UserModel

  @Field(() => CategoryModel, { nullable: true })
  category?: CategoryModel | null

  @Field(() => GraphQLISODateTime)
  createdAt!: Date

  @Field(() => GraphQLISODateTime)
  updatedAt!: Date
}
