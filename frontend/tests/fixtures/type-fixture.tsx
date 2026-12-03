import { Type } from "@/components/type"

export default function Fixture() {
  return (
    <main className="flex flex-col items-start gap-10 bg-white p-8">
      <Type data-testid="green" />
      <Type category="red" data-testid="red" />
    </main>
  )
}
