import { Arg, Mutation, Query, Resolver, UseMiddleware } from "type-graphql"
import { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input"
import { GqlUserId } from "../graphql/decorators/user.decorator"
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
    @GqlUserId() userId: string
  ): Promise<CategoryModel> {
    return this.categoryService.createCategory(data, userId)
  }

  @Query(() => [CategoryModel])
  async getCategories(@GqlUserId() userId: string): Promise<CategoryModel[]> {
    return this.categoryService.getCategories(userId)
  }

  @Mutation(() => CategoryModel)
  async updateCategory(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateCategoryInput) data: UpdateCategoryInput,
    @GqlUserId() userId: string
  ): Promise<CategoryModel> {
    return this.categoryService.updateCategory(id, data, userId)
  }

  @Mutation(() => Boolean)
  async deleteCategory(
    @Arg('id', () => String) id: string,
    @GqlUserId() userId: string
  ): Promise<boolean> {
    return this.categoryService.deleteCategory(id, userId)
  }
}
