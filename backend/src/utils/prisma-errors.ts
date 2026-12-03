import { Prisma } from "../generated/prisma/client"

const PRISMA_ERROR_CODE = {
  UNIQUE_CONSTRAINT: "P2002",
  FOREIGN_KEY_VIOLATION: "P2003",
  RECORD_NOT_FOUND: "P2025",
} as const

function hasPrismaErrorCode(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
}

export function isUniqueConstraintError(error: unknown): boolean {
  return hasPrismaErrorCode(error, PRISMA_ERROR_CODE.UNIQUE_CONSTRAINT)
}

export function isForeignKeyError(error: unknown): boolean {
  return hasPrismaErrorCode(error, PRISMA_ERROR_CODE.FOREIGN_KEY_VIOLATION)
}

export function isRecordNotFoundError(error: unknown): boolean {
  return hasPrismaErrorCode(error, PRISMA_ERROR_CODE.RECORD_NOT_FOUND)
}
