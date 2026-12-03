import { ChevronLeft, ChevronRight } from "lucide-react"
import { Link } from "@/components/link"

export default function Fixture() {
  return (
    <main className="flex flex-col items-start gap-8 bg-white p-8">
      <Link href="#target">Label</Link>
      <Link href="#target" leftIcon={ChevronLeft}>
        Anterior
      </Link>
      <Link href="#target" rightIcon={ChevronRight}>
        Próximo
      </Link>
      <Link href="#target" leftIcon={ChevronLeft} rightIcon={ChevronRight}>
        Ambos
      </Link>
      <div id="target">Destino</div>
    </main>
  )
}
