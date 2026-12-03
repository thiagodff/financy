import { useState } from "react"
import { UserRoundPlus } from "lucide-react"
import { LabelButton } from "@/components/label-button"

export default function Fixture() {
  const [clicks, setClicks] = useState(0)
  return (
    <main className="flex flex-col items-start gap-6 bg-white p-8">
      {(["md", "sm"] as const).map((size) =>
        (["solid", "outline"] as const).map((variant) => (
          <div key={`${size}-${variant}`} className="flex gap-4">
            <LabelButton
              data-testid={`${size}-${variant}`}
              variant={variant}
              size={size}
              icon={UserRoundPlus}
              onClick={() => setClicks(clicks + 1)}
            >
              Label
            </LabelButton>
            <LabelButton
              data-testid={`${size}-${variant}-disabled`}
              variant={variant}
              size={size}
              icon={UserRoundPlus}
              disabled
              onClick={() => setClicks(clicks + 1)}
            >
              Label
            </LabelButton>
          </div>
        ))
      )}
      <LabelButton>Sem ícone</LabelButton>
      <output>{clicks}</output>
    </main>
  )
}
