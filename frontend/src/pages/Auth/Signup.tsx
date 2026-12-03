import { useRef, useState, type SubmitEvent } from "react"
import { LogIn, Mail, UserRound } from "lucide-react"
import { Input } from "@/components/input"
import { LabelButton } from "@/components/label-button"
import { useAuthStore } from "@/stores/auth"
import { AuthAlternative, AuthLayout } from "./components/AuthLayout"
import { PasswordInput } from "./components/PasswordInput"
import { authErrorMessage } from "./errors"

export function Signup() {
  const signup = useAuthStore((state) => state.signup)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const submitting = useRef(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name")).trim()
    if (!name) {
      setError("Informe seu nome completo.")
      return
    }
    submitting.current = true
    setLoading(true)
    setError("")
    try {
      await signup({
        name,
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      })
    } catch (error) {
      setError(authErrorMessage(error))
    } finally {
      submitting.current = false
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Criar conta"
      description="Comece a controlar suas finanças ainda hoje"
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={loading}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome completo"
            name="name"
            placeholder="Seu nome completo"
            autoComplete="name"
            leftIcon={UserRound}
            required
            disabled={loading}
          />
          <Input
            label="E-mail"
            name="email"
            type="email"
            placeholder="mail@exemplo.com"
            autoComplete="email"
            leftIcon={Mail}
            required
            disabled={loading}
          />
          <PasswordInput signup disabled={loading} />
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <LabelButton type="submit" disabled={loading} className="w-full">
          {loading ? "Cadastrando..." : "Cadastrar"}
        </LabelButton>
        <AuthAlternative
          prompt="Já tem uma conta?"
          to="/login"
          label="Fazer login"
          icon={LogIn}
        />
      </form>
    </AuthLayout>
  )
}
