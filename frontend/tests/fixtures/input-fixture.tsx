import { Mail, Eye } from "lucide-react"
import { Input } from "@/components/input"

export default function Fixture() {
  return (
    <main className="flex w-[460px] flex-col gap-10 bg-white p-4">
      <Input
        label="Empty"
        helper="Helper"
        placeholder="Placeholder"
        leftIcon={Mail}
      />
      <Input
        label="Filled"
        defaultValue="Text"
        helper="Helper"
        leftIcon={Mail}
        rightIcon={Eye}
      />
      <Input
        label="Error"
        defaultValue="Text"
        helper="Helper"
        error
        leftIcon={Mail}
      />
      <Input
        label="Disabled"
        defaultValue="Text"
        helper="Helper"
        disabled
        leftIcon={Mail}
      />
      <Input label="Message" error="Campo obrigatório" />
      <Input
        variant="select"
        label="Select"
        helper="Helper"
        defaultValue="one"
        leftIcon={Mail}
        options={[
          { value: "one", label: "Option 1" },
          { value: "two", label: "Option 2" },
          { value: "three", label: "Option 3" },
        ]}
      />
    </main>
  )
}
