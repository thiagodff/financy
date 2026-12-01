import { GraphQLError } from "graphql"
import { prisma } from "../../prisma/prisma"
import type { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input"
import { Prisma } from "../generated/prisma/client"

export class CategoryService {
  async createCategory(data: CreateCategoryInput, userId: string) {
    const { title, description, icon, color } = data

    return prisma.category.create({
      data: { title, description, icon, color, userId },
    })
  }

  async getCategories(userId: string) {
    return prisma.category.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    })
  }

  async updateCategory(id: string, data: UpdateCategoryInput, userId: string) {
    const { description } = data
    const title = data.title ?? undefined
    const icon = data.icon ?? undefined
    const color = data.color ?? undefined

    if (title === undefined && description === undefined && icon === undefined && color === undefined) {
      throw new GraphQLError('Provide at least one category field to update', {
        extensions: { code: 'BAD_USER_INPUT' },
      })
    }

    return this.requireCategory(prisma.category.update({
      where: { id, userId },
      data: { title, description, icon, color },
    }))
  }

  async deleteCategory(id: string, userId: string): Promise<boolean> {
    await this.requireCategory(prisma.category.delete({ where: { id, userId } }))
    return true
  }

  private async requireCategory<T>(operation: Promise<T>): Promise<T> {
    try {
      return await operation
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new GraphQLError('Category not found', { extensions: { code: 'NOT_FOUND' } })
      }
      throw error
    }
  }
}
