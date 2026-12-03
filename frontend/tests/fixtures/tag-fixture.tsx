import { Tag } from "@/components/tag"

export default function Fixture() {
  return (
    <main className="flex flex-wrap gap-8 bg-white p-8">
      {(
        [
          "gray",
          "blue",
          "purple",
          "pink",
          "red",
          "orange",
          "yellow",
          "green",
        ] as const
      ).map((category) => (
        <Tag key={category} category={category} data-testid={category}>
          Label
        </Tag>
      ))}
    </main>
  )
}
