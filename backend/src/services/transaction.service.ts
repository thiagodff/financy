import { prisma } from "../../prisma/prisma"
import {
  CreateTransactionInput,
  ListTransactionsFilterInput,
  UpdateTransactionInput,
} from "../dtos/input/transaction.input"
import { Prisma } from "../generated/prisma/client"

export class TransactionService {
  async createTransaction(data: CreateTransactionInput, userId: string) {
    if (data.amount <= 0) {
      throw new Error("Amount must be greater than zero")
    }

    if (data.categoryId) {
      await this.ensureUserCategory(data.categoryId, userId)
    }

    return prisma.transaction.create({
      data: {
        description: data.description,
        type: data.type,
        amount: data.amount,
        date: data.date,
        categoryId: data.categoryId,
        userId,
      },
    })
  }

  async findTransactionById(id: string, userId: string) {
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!transaction) {
      throw new Error("Transaction not found")
    }

    return transaction
  }

  async getTransactions(userId: string, filter?: ListTransactionsFilterInput) {
    const where: Prisma.TransactionWhereInput = { userId }

    if (filter?.search) {
      where.description = {
        contains: filter.search,
      }
    }

    if (filter?.type) {
      where.type = filter.type
    }

    if (filter?.categoryId) {
      where.categoryId = filter.categoryId
    }

    if (filter?.month != null && filter?.year != null) {
      if (filter.month < 1 || filter.month > 12) {
        throw new Error("Invalid month")
      }

      where.date = {
        gte: new Date(Date.UTC(filter.year, filter.month - 1, 1)),
        lt: new Date(Date.UTC(filter.year, filter.month, 1)),
      }
    } else if (filter?.year != null) {
      where.date = {
        gte: new Date(Date.UTC(filter.year, 0, 1)),
        lt: new Date(Date.UTC(filter.year + 1, 0, 1)),
      }
    }

    return prisma.transaction.findMany({
      where,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    })
  }

  async updateTransaction(id: string, data: UpdateTransactionInput, userId: string) {
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!transaction) {
      throw new Error("Transaction not found")
    }

    if (data.amount !== undefined && data.amount <= 0) {
      throw new Error("Amount must be greater than zero")
    }

    if (data.categoryId) {
      await this.ensureUserCategory(data.categoryId, userId)
    }

    return prisma.transaction.update({
      where: {
        id: transaction.id,
      },
      data: {
        description: data.description,
        type: data.type,
        amount: data.amount,
        date: data.date,
        categoryId: data.categoryId,
      },
    })
  }

  async deleteTransaction(id: string, userId: string): Promise<boolean> {
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!transaction) {
      throw new Error("Transaction not found")
    }

    await prisma.transaction.delete({
      where: {
        id: transaction.id,
      },
    })

    return true
  }

  async listTransactionsByCategoryId(categoryId: string, userId: string) {
    return prisma.transaction.findMany({
      where: {
        categoryId,
        userId,
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    })
  }

  async countTransactionsByCategoryId(categoryId: string, userId: string): Promise<number> {
    return prisma.transaction.count({
      where: {
        categoryId,
        userId,
      },
    })
  }

  async sumTransactionsByCategoryId(categoryId: string, userId: string): Promise<number> {
    const result = await prisma.transaction.aggregate({
      where: {
        categoryId,
        userId,
      },
      _sum: {
        amount: true,
      },
    })

    return result._sum.amount ?? 0
  }

  private async ensureUserCategory(categoryId: string, userId: string) {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
    })

    if (!category) {
      throw new Error("Category not found")
    }
  }
}
