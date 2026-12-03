import { useEffect, useRef, useState, type SubmitEvent } from "react"
import { useMutation, useQuery } from "@apollo/client/react"
import { LogOut, Mail, UserRound } from "lucide-react"
import { Input } from "@/components/input"
import { LabelButton } from "@/components/label-button"
import { UserAvatar } from "@/components/user-avatar"
import { GET_USER } from "@/lib/graphql/queries/User"
import { UPDATE_USER } from "@/lib/graphql/mutations/User"
import { useAuthStore } from "@/stores/auth"

export function Profile() {
  const sessionUser = useAuthStore((state) => state.session?.user)
  const setUser = useAuthStore((state) => state.setUser)
  const logout = useAuthStore((state) => state.logout)
  const { data, loading, error, refetch } = useQuery(GET_USER, {
    fetchPolicy: "network-only",
  })
  const [updateUser, { loading: saving }] = useMutation(UPDATE_USER, {
    update(cache, { data }) {
      if (
        data?.updateUser &&
        useAuthStore.getState().session?.user.id === data.updateUser.id
      )
        cache.writeQuery({
          query: GET_USER,
          data: { getUser: data.updateUser },
        })
    },
  })
  const [feedback, setFeedback] = useState<{
    error: boolean
    text: string
  } | null>(null)
  const submitting = useRef(false)
  const user = data?.getUser ?? sessionUser

  useEffect(() => {
    if (data?.getUser) setUser(data.getUser)
  }, [data, setUser])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || loading || error) return
    const name = String(
      new FormData(event.currentTarget).get("name") ?? ""
    ).trim()
    if (!name) {
      setFeedback({ error: true, text: "Informe seu nome completo." })
      return
    }
    submitting.current = true
    setFeedback(null)
    try {
      const { data } = await updateUser({ variables: { data: { name } } })
      if (!data?.updateUser) throw new Error("Missing user")
      setUser(data.updateUser)
      setFeedback({ error: false, text: "Perfil atualizado com sucesso." })
    } catch {
      setFeedback({
        error: true,
        text: "Não foi possível salvar as alterações. Tente novamente.",
      })
    } finally {
      submitting.current = false
    }
  }

  if (!user) return null

  return (
    <main className="flex min-h-[calc(100dvh-69px)] justify-center px-4 py-8 sm:p-12">
      <section
        aria-label="Perfil do usuário"
        className="flex h-fit w-full max-w-md flex-col gap-8 rounded-xl border border-gray-200 bg-white p-8"
      >
        <div className="flex flex-col items-center gap-6 text-center">
          <UserAvatar name={user.name} size="lg" />
          <div className="w-full space-y-0.5">
            <h1 className="text-xl leading-7 font-semibold break-words">
              {user.name}
            </h1>
            <p className="text-base leading-6 break-all text-gray-500">
              {user.email}
            </p>
          </div>
        </div>
        <hr className="border-gray-200" />
        <form
          onSubmit={handleSubmit}
          aria-busy={loading || saving}
          className="flex flex-col gap-8"
        >
          <div
            key={`${user.id}-${user.updatedAt}`}
            className="flex flex-col gap-4"
          >
            <Input
              name="name"
              label="Nome completo"
              autoComplete="name"
              defaultValue={user.name}
              leftIcon={UserRound}
              required
              disabled={loading || saving || Boolean(error)}
            />
            <Input
              name="email"
              label="E-mail"
              type="email"
              defaultValue={user.email}
              leftIcon={Mail}
              helper="O e-mail não pode ser alterado"
              disabled
            />
          </div>
          {loading && (
            <p role="status" className="text-sm text-gray-600">
              Carregando perfil...
            </p>
          )}
          {error && (
            <div role="alert" className="space-y-2 text-sm text-danger">
              <p>Não foi possível carregar seu perfil.</p>
              <LabelButton
                size="sm"
                variant="outline"
                onClick={() => {
                  void refetch().catch(() => {})
                }}
              >
                Tentar novamente
              </LabelButton>
            </div>
          )}
          {feedback && (
            <p
              role={feedback.error ? "alert" : "status"}
              className={
                feedback.error
                  ? "text-sm text-danger"
                  : "text-sm text-brand-base"
              }
            >
              {feedback.text}
            </p>
          )}
          <div className="flex flex-col gap-4">
            <LabelButton
              type="submit"
              disabled={loading || saving || Boolean(error)}
            >
              {saving ? "Salvando..." : "Salvar alterações"}
            </LabelButton>
            <LabelButton
              variant="outline"
              onClick={() => void logout()}
              className="[&_svg]:text-danger"
              icon={LogOut}
            >
              Sair da conta
            </LabelButton>
          </div>
        </form>
      </section>
    </main>
  )
}
