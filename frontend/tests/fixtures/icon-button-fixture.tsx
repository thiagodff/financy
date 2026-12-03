import { useState } from "react"
import { Trash, UserRoundPlus } from "lucide-react"
import { IconButton } from "@/components/icon-button"

export default function Fixture() {
  const [clicks, setClicks] = useState(0)
  return (
    <main className="flex gap-10 bg-white p-8">
      <IconButton
        aria-label="Adicionar"
        icon={UserRoundPlus}
        onClick={() => setClicks(clicks + 1)}
      />
      <IconButton
        aria-label="Excluir"
        variant="danger"
        icon={Trash}
        onClick={() => setClicks(clicks + 1)}
      />
      <IconButton
        aria-label="Adicionar indisponível"
        icon={UserRoundPlus}
        disabled
        onClick={() => setClicks(clicks + 1)}
      />
      <IconButton
        aria-label="Excluir indisponível"
        variant="danger"
        icon={Trash}
        disabled
        onClick={() => setClicks(clicks + 1)}
      />
      <output>{clicks}</output>
    </main>
  )
}
