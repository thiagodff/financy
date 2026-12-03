import { create } from "zustand"
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware"

import { apolloClient } from "@/lib/graphql/apollo"
import { LOGIN } from "@/lib/graphql/mutations/Login"
import { REGISTER } from "@/lib/graphql/mutations/Register"
import type { AuthPayload, LoginInput, RegisterInput, User } from "@/types/auth"

type Session = AuthPayload & { rememberMe: boolean; expiresAt: number }
interface AuthState {
  session: Session | null
  login: (data: LoginInput, rememberMe?: boolean) => Promise<void>
  signup: (data: RegisterInput) => Promise<void>
  setUser: (user: User) => void
  logout: () => Promise<void>
}

// Keep unremembered sessions in this tab; never persist form fields/passwords.
const storage: StateStorage = {
  getItem: (name) => sessionStorage.getItem(name) ?? localStorage.getItem(name),
  setItem: (name, value) => {
    const remembered = JSON.parse(value).state.session?.rememberMe
    const target = remembered ? localStorage : sessionStorage
    const other = remembered ? sessionStorage : localStorage
    other.removeItem(name)
    target.setItem(name, value)
  },
  removeItem: (name) => {
    localStorage.removeItem(name)
    sessionStorage.removeItem(name)
  },
}

function createSession(payload: AuthPayload, rememberMe: boolean): Session {
  const { exp } = JSON.parse(
    atob(payload.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
  )
  if (typeof exp !== "number" || exp * 1000 <= Date.now()) {
    throw new Error("Invalid session")
  }
  return { ...payload, rememberMe, expiresAt: exp * 1000 }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setUser: (user) =>
        set((state) =>
          state.session?.user.id === user.id
            ? { session: { ...state.session, user } }
            : {}
        ),
      login: async (input, rememberMe = false) => {
        const { data } = await apolloClient.mutate({
          mutation: LOGIN,
          variables: { data: input },
          fetchPolicy: "no-cache",
        })
        if (!data?.login) throw new Error("Missing session")
        set({ session: createSession(data.login, rememberMe) })
      },
      signup: async (input) => {
        const { data } = await apolloClient.mutate({
          mutation: REGISTER,
          variables: { data: input },
          fetchPolicy: "no-cache",
        })
        if (!data?.register) throw new Error("Missing session")
        set({ session: createSession(data.register, false) })
      },
      logout: async () => {
        set({ session: null })
        storage.removeItem("financy-auth")
        await apolloClient.clearStore()
      },
    }),
    {
      name: "financy-auth",
      storage: createJSONStorage(() => storage),
      partialize: ({ session }) => ({ session }),
      merge: (persisted, current) => {
        const session = (persisted as { session?: Session } | undefined)
          ?.session
        return {
          ...current,
          session:
            session?.token && session.user && session.expiresAt > Date.now()
              ? session
              : null,
        }
      },
    }
  )
)
