import { Arg, FieldResolver, Float, Int, Mutation, Query, Resolver, Root, UseMiddleware } from "type-graphql"
import { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input"
import { User } from "../generated/prisma/client"
import { GqlUser } from "../graphql/decorators/user.decorator"
import { isAuth } from "../middlewares/auth.middleware"
import { CategoryModel } from "../models/category.model"
import { TransactionModel } from "../models/transaction.model"
import { UserModel } from "../models/user.model"
import { CategoryService } from "../services/category.service"
import { TransactionService } from "../services/transaction.service"
import { UserService } from "../services/user.service"

@Resolver(() => CategoryModel)
@UseMiddleware(isAuth)
export class CategoryResolver {
  private categoryService = new CategoryService()
  private transactionService = new TransactionService()
  private userService = new UserService()

  @Mutation(() => CategoryModel)
  async createCategory(
    @Arg('data', () => CreateCategoryInput) data: CreateCategoryInput,
    @GqlUser() user: User
  ): Promise<CategoryModel> {
    return this.categoryService.createCategory(data, user.id)
  }

  @Query(() => [CategoryModel])
  async getCategories(@GqlUser() user: User): Promise<CategoryModel[]> {
    return this.categoryService.getCategories(user.id)
  }

  @Query(() => CategoryModel)
  async getCategory(
    @Arg('id', () => String) id: string,
    @GqlUser() user: User
  ): Promise<CategoryModel> {
    return this.categoryService.findCategoryById(id, user.id)
  }

  @Mutation(() => CategoryModel)
  async updateCategory(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateCategoryInput) data: UpdateCategoryInput,
    @GqlUser() user: User
  ): Promise<CategoryModel> {
    return this.categoryService.updateCategory(id, data, user.id)
  }

  @Mutation(() => Boolean)
  async deleteCategory(
    @Arg('id', () => String) id: string,
    @GqlUser() user: User
  ): Promise<boolean> {
    return this.categoryService.deleteCategory(id, user.id)
  }

  @FieldResolver(() => UserModel)
  async user(@Root() category: CategoryModel): Promise<UserModel> {
    return this.userService.findUser(category.userId)
  }

  @FieldResolver(() => [TransactionModel])
  async transactions(@Root() category: CategoryModel): Promise<TransactionModel[]> {
    return this.transactionService.listTransactionsByCategoryId(category.id, category.userId)
  }

  @FieldResolver(() => Int)
  async transactionsCount(@Root() category: CategoryModel): Promise<number> {
    return this.transactionService.countTransactionsByCategoryId(category.id, category.userId)
  }

  @FieldResolver(() => Float)
  async totalAmount(@Root() category: CategoryModel): Promise<number> {
    return this.transactionService.sumTransactionsByCategoryId(category.id, category.userId)
  }
}
