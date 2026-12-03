import { useState } from "react"
import { PaginationButton } from "@/components/pagination-button"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination"

export default function Fixture() {
  const [page, setPage] = useState(1)
  return (
    <main className="bg-white p-8">
      <Pagination aria-label="Paginação">
        <PaginationContent>
          <PaginationItem>
            <PaginationButton aria-label="Página 1" onClick={() => setPage(1)}>
              1
            </PaginationButton>
          </PaginationItem>
          <PaginationItem>
            <PaginationButton
              aria-label="Página 2"
              isActive
              onClick={() => setPage(2)}
            >
              2
            </PaginationButton>
          </PaginationItem>
          <PaginationItem>
            <PaginationButton
              aria-label="Página 3"
              disabled
              onClick={() => setPage(3)}
            >
              3
            </PaginationButton>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <output>{page}</output>
    </main>
  )
}
