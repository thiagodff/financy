import { prisma } from "../../prisma/prisma"
import {
  CreateTransactionInput,
  ListTransactionsFilterInput,
  UpdateTransactionInput,
} from "../dtos/input/transaction.input"
import { Prisma } from "../generated/prisma/client"
import {
  isForeignKeyError,
  isRecordNotFoundError,
  isUniqueConstraintError,
} from "../utils/prisma-errors"

type PrismaClientOrTx = typeof prisma | Prisma.TransactionClient

export class TransactionService {
  async createTransaction(data: CreateTransactionInput, userId: string) {
    if (data.amount <= 0) {
      throw new Error("Amount must be greater than zero")
    }

    const idempotencyKey = data.idempotencyKey?.trim() || undefined

    try {
      return await prisma.$transaction(async (tx) => {
        if (idempotencyKey) {
          const existing = await this.findByIdempotencyKey(tx, userId, idempotencyKey)
          if (existing) return existing
        }

        if (data.categoryId) {
          await this.ensureUserCategory(tx, data.categoryId, userId)
        }

        return tx.transaction.create({
          data: {
            description: data.description,
            type: data.type,
            amount: data.amount,
            date: data.date,
            categoryId: data.categoryId,
            idempotencyKey,
            userId,
          },
        })
      })
    } catch (error) {
      if (idempotencyKey && isUniqueConstraintError(error)) {
        const existing = await this.findByIdempotencyKey(prisma, userId, idempotencyKey)
        if (existing) return existing
      }

      if (isForeignKeyError(error)) {
        throw new Error("Category not found")
      }

      throw error
    }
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
    const where: Prisma.TransactionWhereInput = {
      userId,
      description: filter?.search ? { contains: filter.search } : undefined,
      type: filter?.type,
      categoryId: filter?.categoryId,
      date: this.buildDateRange(filter?.month, filter?.year),
    }

    return prisma.transaction.findMany({
      where,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    })
  }

  async updateTransaction(id: string, data: UpdateTransactionInput, userId: string) {
    if (data.amount !== undefined && data.amount <= 0) {
      throw new Error("Amount must be greater than zero")
    }

    try {
      return await prisma.$transaction(async (tx) => {
        const transaction = await tx.transaction.findFirst({
          where: { id, userId },
        })

        if (!transaction) {
          throw new Error("Transaction not found")
        }

        if (data.categoryId) {
          await this.ensureUserCategory(tx, data.categoryId, userId)
        }

        return tx.transaction.update({
          where: { id: transaction.id },
          data: {
            description: data.description,
            type: data.type,
            amount: data.amount,
            date: data.date,
            categoryId: data.categoryId,
          },
        })
      })
    } catch (error) {
      if (isForeignKeyError(error)) {
        throw new Error("Category not found")
      }

      if (isRecordNotFoundError(error)) {
        throw new Error("Transaction not found")
      }

      throw error
    }
  }

  async deleteTransaction(id: string, userId: string): Promise<boolean> {
    const { count } = await prisma.transaction.deleteMany({
      where: { id, userId },
    })

    if (count === 0) {
      throw new Error("Transaction not found")
    }

    return true
  }

  async listTransactionsByCategoryId(categoryId: string, userId: string) {
    return prisma.transaction.findMany({
      where: { categoryId, userId },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    })
  }

  async countTransactionsByCategoryId(categoryId: string, userId: string): Promise<number> {
    return prisma.transaction.count({
      where: { categoryId, userId },
    })
  }

  async sumTransactionsByCategoryId(categoryId: string, userId: string): Promise<number> {
    const result = await prisma.transaction.aggregate({
      where: { categoryId, userId },
      _sum: { amount: true },
    })

    return result._sum.amount ?? 0
  }

  private findByIdempotencyKey(
    db: PrismaClientOrTx,
    userId: string,
    idempotencyKey: string
  ) {
    return db.transaction.findUnique({
      where: {
        userId_idempotencyKey: { userId, idempotencyKey },
      },
    })
  }

  private async ensureUserCategory(
    db: PrismaClientOrTx,
    categoryId: string,
    userId: string
  ) {
    const category = await db.category.findFirst({
      where: { id: categoryId, userId },
    })

    if (!category) {
      throw new Error("Category not found")
    }
  }

  private buildDateRange(month?: number, year?: number): Prisma.DateTimeFilter | undefined {
    if (year == null) return undefined

    if (month == null) {
      return {
        gte: new Date(Date.UTC(year, 0, 1)),
        lt: new Date(Date.UTC(year + 1, 0, 1)),
      }
    }

    if (month < 1 || month > 12) {
      throw new Error("Invalid month")
    }

    return {
      gte: new Date(Date.UTC(year, month - 1, 1)),
      lt: new Date(Date.UTC(year, month, 1)),
    }
  }
}
