import { Arg, FieldResolver, Int, Mutation, Query, Resolver, Root, UseMiddleware } from "type-graphql"
import {
  CreateTransactionInput,
  ListTransactionsFilterInput,
  UpdateTransactionInput,
} from "../dtos/input/transaction.input"
import { TransactionsOutput, TransactionsSummaryOutput } from "../dtos/output/transaction.output"
import { User } from "../generated/prisma/client"
import { GqlUser } from "../graphql/decorators/user.decorator"
import { isAuth } from "../middlewares/auth.middleware"
import { CategoryModel } from "../models/category.model"
import { TransactionModel } from "../models/transaction.model"
import { UserModel } from "../models/user.model"
import { CategoryService } from "../services/category.service"
import { TransactionService } from "../services/transaction.service"
import { UserService } from "../services/user.service"

@Resolver(() => TransactionModel)
@UseMiddleware(isAuth)
export class TransactionResolver {
  private transactionService = new TransactionService()
  private categoryService = new CategoryService()
  private userService = new UserService()

  @Mutation(() => TransactionModel)
  async createTransaction(
    @Arg('data', () => CreateTransactionInput) data: CreateTransactionInput,
    @GqlUser() user: User
  ): Promise<TransactionModel> {
    return this.transactionService.createTransaction(data, user.id)
  }

  @Query(() => TransactionsOutput)
  async getTransactions(
    @GqlUser() user: User,
    @Arg('filter', () => ListTransactionsFilterInput, { nullable: true }) filter?: ListTransactionsFilterInput
  ): Promise<TransactionsOutput> {
    return this.transactionService.getTransactions(user.id, filter)
  }

  @Query(() => TransactionsSummaryOutput)
  async getTransactionsSummary(
    @GqlUser() user: User,
    @Arg('month', () => Int, { nullable: true }) month?: number,
    @Arg('year', () => Int, { nullable: true }) year?: number
  ): Promise<TransactionsSummaryOutput> {
    return this.transactionService.getTransactionsSummary(user.id, month, year)
  }

  @Query(() => TransactionModel)
  async getTransaction(
    @Arg('id', () => String) id: string,
    @GqlUser() user: User
  ): Promise<TransactionModel> {
    return this.transactionService.findTransactionById(id, user.id)
  }

  @Mutation(() => TransactionModel)
  async updateTransaction(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateTransactionInput) data: UpdateTransactionInput,
    @GqlUser() user: User
  ): Promise<TransactionModel> {
    return this.transactionService.updateTransaction(id, data, user.id)
  }

  @Mutation(() => Boolean)
  async deleteTransaction(
    @Arg('id', () => String) id: string,
    @GqlUser() user: User
  ): Promise<boolean> {
    return this.transactionService.deleteTransaction(id, user.id)
  }

  @FieldResolver(() => UserModel)
  async user(@Root() transaction: TransactionModel): Promise<UserModel> {
    return this.userService.findUser(transaction.userId)
  }

  @FieldResolver(() => CategoryModel, { nullable: true })
  async category(@Root() transaction: TransactionModel): Promise<CategoryModel | null> {
    if (!transaction.categoryId) {
      return null
    }

    return this.categoryService.findCategoryById(transaction.categoryId, transaction.userId)
  }
}
