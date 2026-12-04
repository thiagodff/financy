import { create } from "zustand"
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware"

import { apolloClient } from "@/lib/graphql/apollo"
import { LOGIN } from "@/lib/graphql/mutations/Login"
import { REFRESH_TOKEN } from "@/lib/graphql/mutations/RefreshToken"
import { REGISTER } from "@/lib/graphql/mutations/Register"
import type { AuthPayload, LoginInput, RegisterInput, User } from "@/types/auth"

export type Session = AuthPayload & {
  rememberMe: boolean
  expiresAt: number
  refreshExpiresAt: number | null
}

interface AuthState {
  session: Session | null
  login: (data: LoginInput, rememberMe?: boolean) => Promise<void>
  signup: (data: RegisterInput) => Promise<void>
  refreshSession: () => Promise<string | null>
  setUser: (user: User) => void
  logout: () => Promise<void>
}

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

function parseTokenExp(token: string | undefined | null): number | null {
  if (!token) return null
  const payload = token.split(".")[1]
  if (!payload) return null
  try {
    const { exp } = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    )
    return typeof exp === "number" ? exp * 1000 : null
  } catch {
    return null
  }
}

export function hasValidRefreshToken(
  session: Session | null | undefined,
  now = Date.now()
): boolean {
  return Boolean(
    session?.refreshToken &&
    session.refreshExpiresAt !== null &&
    session.refreshExpiresAt > now
  )
}

function createSession(payload: AuthPayload, rememberMe: boolean): Session {
  const expiresAt = parseTokenExp(payload.token)
  if (expiresAt === null || expiresAt <= Date.now()) {
    throw new Error("Invalid session")
  }
  return {
    ...payload,
    rememberMe,
    expiresAt,
    refreshExpiresAt: parseTokenExp(payload.refreshToken),
  }
}

function hydrateSession(
  persisted: Partial<Session> | null | undefined
): Session | null {
  if (
    !persisted?.token ||
    !persisted.user ||
    typeof persisted.expiresAt !== "number"
  ) {
    return null
  }

  const refreshExpiresAt =
    typeof persisted.refreshExpiresAt === "number"
      ? persisted.refreshExpiresAt
      : parseTokenExp(persisted.refreshToken)

  const session: Session = {
    user: persisted.user,
    token: persisted.token,
    refreshToken: persisted.refreshToken ?? "",
    rememberMe: Boolean(persisted.rememberMe),
    expiresAt: persisted.expiresAt,
    refreshExpiresAt,
  }

  const now = Date.now()
  if (session.expiresAt > now || hasValidRefreshToken(session, now)) {
    return session
  }

  return null
}

let refreshPromise: Promise<string | null> | null = null
let sessionVersion = 0

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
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
          context: { skipAuthRefresh: true },
        })
        if (!data?.login) throw new Error("Missing session")
        sessionVersion++
        refreshPromise = null
        set({ session: createSession(data.login, rememberMe) })
      },
      signup: async (input) => {
        const { data } = await apolloClient.mutate({
          mutation: REGISTER,
          variables: { data: input },
          fetchPolicy: "no-cache",
          context: { skipAuthRefresh: true },
        })
        if (!data?.register) throw new Error("Missing session")
        sessionVersion++
        refreshPromise = null
        set({ session: createSession(data.register, false) })
      },
      refreshSession: async () => {
        if (refreshPromise) return refreshPromise

        const currentSession = get().session
        if (!hasValidRefreshToken(currentSession) || !currentSession) {
          await get().logout()
          return null
        }

        const version = sessionVersion
        const { refreshToken, rememberMe } = currentSession

        refreshPromise = (async () => {
          try {
            const { data } = await apolloClient.mutate({
              mutation: REFRESH_TOKEN,
              variables: { data: { refreshToken } },
              fetchPolicy: "no-cache",
              context: { skipAuthRefresh: true },
            })

            if (version !== sessionVersion) return null
            if (!data?.refreshToken) throw new Error("Missing session")

            const nextSession = createSession(data.refreshToken, rememberMe)
            set({ session: nextSession })
            return nextSession.token
          } catch {
            if (version === sessionVersion) {
              await get().logout()
            }
            return null
          } finally {
            refreshPromise = null
          }
        })()

        return refreshPromise
      },
      logout: async () => {
        sessionVersion++
        refreshPromise = null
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
        const session = (
          persisted as { session?: Partial<Session> } | undefined
        )?.session
        return {
          ...current,
          session: hydrateSession(session),
        }
      },
    }
  )
)
