import { useRef, useState, type SubmitEvent } from "react"
import { Check, Mail, UserRoundPlus } from "lucide-react"
import { Input } from "@/components/input"
import { LabelButton } from "@/components/label-button"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/stores/auth"
import { AuthAlternative, AuthLayout } from "./components/AuthLayout"
import { PasswordInput } from "./components/PasswordInput"
import { authErrorMessage } from "./errors"

export function Login() {
  const login = useAuthStore((state) => state.login)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [recovery, setRecovery] = useState(false)
  const submitting = useRef(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = new FormData(event.currentTarget)
    submitting.current = true
    setLoading(true)
    setError("")
    try {
      await login(
        {
          email: String(form.get("email")).trim(),
          password: String(form.get("password")),
        },
        form.get("rememberMe") === "on"
      )
    } catch (error) {
      setError(authErrorMessage(error))
    } finally {
      submitting.current = false
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Fazer login"
      description="Entre na sua conta para continuar"
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={loading}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-4">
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
          <PasswordInput disabled={loading} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm leading-5 text-gray-700">
              <span className="relative inline-flex size-4 shrink-0">
                <input
                  name="rememberMe"
                  type="checkbox"
                  disabled={loading}
                  className="peer size-4 appearance-none rounded border border-gray-300 bg-white checked:border-brand-base checked:bg-brand-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-base"
                />
                <Check
                  aria-hidden
                  className="pointer-events-none absolute inset-0 hidden size-4 text-white peer-checked:block"
                />
              </span>
              Lembrar-me
            </label>
            <Button
              variant="link"
              className="h-auto rounded-none border-0 p-0 text-sm leading-5"
              onClick={() => setRecovery(!recovery)}
              aria-expanded={recovery}
              aria-controls="password-recovery"
            >
              Recuperar senha
            </Button>
          </div>
          {recovery && (
            <p
              id="password-recovery"
              role="status"
              className="text-sm text-gray-600"
            >
              A recuperação de senha ainda não está disponível.
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <LabelButton type="submit" disabled={loading} className="w-full">
          {loading ? "Entrando..." : "Entrar"}
        </LabelButton>
        <AuthAlternative
          prompt="Ainda não tem uma conta?"
          to="/signup"
          label="Criar conta"
          icon={UserRoundPlus}
        />
      </form>
    </AuthLayout>
  )
}
