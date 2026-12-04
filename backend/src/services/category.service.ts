import { prisma } from "../../prisma/prisma"
import { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input"
import { notFoundError } from "../utils/graphql-errors"

export class CategoryService {
  async createCategory(data: CreateCategoryInput, userId: string) {
    return prisma.category.create({
      data: {
        title: data.title,
        description: data.description,
        icon: data.icon,
        color: data.color,
        userId,
      },
    })
  }

  async findCategoryById(id: string, userId: string) {
    const category = await prisma.category.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!category) {
      throw notFoundError("Category not found")
    }

    return category
  }

  async getCategories(userId: string) {
    return prisma.category.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    })
  }

  async updateCategory(id: string, data: UpdateCategoryInput, userId: string) {
    const category = await prisma.category.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!category) {
      throw notFoundError("Category not found")
    }

    return prisma.category.update({
      where: {
        id: category.id,
      },
      data: {
        title: data.title,
        description: data.description,
        icon: data.icon,
        color: data.color,
      },
    })
  }

  async deleteCategory(id: string, userId: string): Promise<boolean> {
    const category = await prisma.category.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!category) {
      throw notFoundError("Category not found")
    }

    await prisma.category.delete({
      where: {
        id: category.id,
      },
    })

    return true
  }
}
