import { useState } from "react"
import { Eye, EyeClosed, Lock } from "lucide-react"
import { Input } from "@/components/input"
import { Button } from "@/components/ui/button"

export function PasswordInput({
  signup = false,
  disabled = false,
}: {
  signup?: boolean
  disabled?: boolean
}) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? Eye : EyeClosed
  return (
    <Input
      label="Senha"
      name="password"
      type={visible ? "text" : "password"}
      placeholder="Digite sua senha"
      autoComplete={signup ? "new-password" : "current-password"}
      required
      minLength={signup ? 8 : undefined}
      disabled={disabled}
      leftIcon={Lock}
      helper={signup ? "A senha deve ter no mínimo 8 caracteres" : undefined}
      rightAction={
        <Button
          variant="ghost"
          size="icon"
          className="size-4 rounded-sm text-gray-700"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible(!visible)}
        >
          <Icon aria-hidden />
        </Button>
      }
    />
  )
}
