import { prisma } from "../../prisma/prisma"
import { CreateCategoryInput, UpdateCategoryInput } from "../dtos/input/category.input"
import { badUserInputError, notFoundError } from "../utils/graphql-errors"

export class CategoryService {
  async createCategory(data: CreateCategoryInput, userId: string) {
    const title = data.title.trim()
    const icon = data.icon.trim()
    const color = data.color.trim()

    if (!title) {
      throw badUserInputError("Title is required")
    }

    if (!icon) {
      throw badUserInputError("Icon is required")
    }

    if (!color) {
      throw badUserInputError("Color is required")
    }

    return prisma.category.create({
      data: {
        title,
        description: data.description?.trim(),
        icon,
        color,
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
    const title = data.title !== undefined ? data.title.trim() : undefined
    const icon = data.icon !== undefined ? data.icon.trim() : undefined
    const color = data.color !== undefined ? data.color.trim() : undefined

    if (title !== undefined && !title) {
      throw badUserInputError("Title is required")
    }

    if (icon !== undefined && !icon) {
      throw badUserInputError("Icon is required")
    }

    if (color !== undefined && !color) {
      throw badUserInputError("Color is required")
    }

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
        title,
        description:
          data.description !== undefined ? data.description.trim() : undefined,
        icon,
        color,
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
