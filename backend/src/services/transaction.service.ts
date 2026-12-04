import { prisma } from "../../prisma/prisma"
import {
  CreateTransactionInput,
  ListTransactionsFilterInput,
  UpdateTransactionInput,
} from "../dtos/input/transaction.input"
import { Prisma } from "../generated/prisma/client"
import { badUserInputError, notFoundError } from "../utils/graphql-errors"
import {
  isForeignKeyError,
  isRecordNotFoundError,
  isUniqueConstraintError,
} from "../utils/prisma-errors"

type PrismaClientOrTx = typeof prisma | Prisma.TransactionClient

const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 100

export class TransactionService {
  async createTransaction(data: CreateTransactionInput, userId: string) {
    const description = data.description.trim()

    if (!description) {
      throw badUserInputError("Description is required")
    }

    if (data.amount <= 0) {
      throw badUserInputError("Amount must be greater than zero")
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
            description,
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
        throw notFoundError("Category not found")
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
      throw notFoundError("Transaction not found")
    }

    return transaction
  }

  async getTransactions(userId: string, filter?: ListTransactionsFilterInput) {
    const page = filter?.page ?? DEFAULT_PAGE
    const pageSize = filter?.pageSize ?? DEFAULT_PAGE_SIZE

    if (page < 1) {
      throw badUserInputError("Page must be greater than or equal to 1")
    }

    if (pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
      throw badUserInputError(`Page size must be between 1 and ${MAX_PAGE_SIZE}`)
    }

    const where: Prisma.TransactionWhereInput = {
      userId,
      description: filter?.search ? { contains: filter.search } : undefined,
      type: filter?.type,
      categoryId: filter?.categoryId,
      date: this.buildDateRange(filter?.month, filter?.year),
    }

    const [items, totalCount] = await prisma.$transaction([
      prisma.transaction.findMany({
        where,
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.transaction.count({ where }),
    ])

    return {
      items,
      totalCount,
      page,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    }
  }

  async getTransactionsSummary(userId: string, month?: number, year?: number) {
    const now = new Date()
    const targetMonth = month ?? now.getUTCMonth() + 1
    const targetYear = year ?? now.getUTCFullYear()
    const monthRange = this.buildDateRange(targetMonth, targetYear)

    const [allIncome, allExpense, monthIncome, monthExpense] = await prisma.$transaction([
      prisma.transaction.aggregate({
        where: { userId, type: "income" },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: "expense" },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: "income", date: monthRange },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: "expense", date: monthRange },
        _sum: { amount: true },
      }),
    ])

    const totalIncome = allIncome._sum.amount ?? 0
    const totalExpense = allExpense._sum.amount ?? 0
    const monthlyIncome = monthIncome._sum.amount ?? 0
    const monthlyExpense = monthExpense._sum.amount ?? 0

    return {
      balance: this.roundCurrency(totalIncome - totalExpense),
      monthlyIncome: this.roundCurrency(monthlyIncome),
      monthlyExpense: this.roundCurrency(monthlyExpense),
    }
  }

  async updateTransaction(id: string, data: UpdateTransactionInput, userId: string) {
    const description =
      data.description !== undefined ? data.description.trim() : undefined

    if (description !== undefined && !description) {
      throw badUserInputError("Description is required")
    }

    if (data.amount !== undefined && data.amount <= 0) {
      throw badUserInputError("Amount must be greater than zero")
    }

    try {
      return await prisma.$transaction(async (tx) => {
        const transaction = await tx.transaction.findFirst({
          where: { id, userId },
        })

        if (!transaction) {
          throw notFoundError("Transaction not found")
        }

        if (data.categoryId) {
          await this.ensureUserCategory(tx, data.categoryId, userId)
        }

        return tx.transaction.update({
          where: { id: transaction.id },
          data: {
            description,
            type: data.type,
            amount: data.amount,
            date: data.date,
            categoryId: data.categoryId,
          },
        })
      })
    } catch (error) {
      if (isForeignKeyError(error)) {
        throw notFoundError("Category not found")
      }

      if (isRecordNotFoundError(error)) {
        throw notFoundError("Transaction not found")
      }

      throw error
    }
  }

  async deleteTransaction(id: string, userId: string): Promise<boolean> {
    const { count } = await prisma.transaction.deleteMany({
      where: { id, userId },
    })

    if (count === 0) {
      throw notFoundError("Transaction not found")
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

    return this.roundCurrency(result._sum.amount ?? 0)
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
      throw notFoundError("Category not found")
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
      throw badUserInputError("Invalid month")
    }

    return {
      gte: new Date(Date.UTC(year, month - 1, 1)),
      lt: new Date(Date.UTC(year, month, 1)),
    }
  }

  private roundCurrency(value: number): number {
    return Number(value.toFixed(2))
  }
}
