import { Arg, Mutation, Query, Resolver, UseMiddleware } from "type-graphql"
import { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input"
import { User } from "../generated/prisma/client"
import { GqlUser } from "../graphql/decorators/user.decorator"
import { isAuth } from "../middlewares/auth.middleware"
import { CategoryModel } from "../models/category.model"
import { CategoryService } from "../services/category.service"

@Resolver(() => CategoryModel)
@UseMiddleware(isAuth)
export class CategoryResolver {
  private categoryService = new CategoryService()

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
}
