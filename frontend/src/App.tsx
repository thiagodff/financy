import { useEffect } from "react"
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom"
import { Login } from "@/pages/Auth/Login"
import { Signup } from "@/pages/Auth/Signup"
import { Profile } from "@/pages/Profile"
import { Layout } from "@/components/Layout"
import { ProtectedRoute, PublicRoute } from "@/components/protected-route"
import { LabelButton } from "@/components/label-button"
import { useAuthStore } from "@/stores/auth"

export default function App() {
  const session = useAuthStore((state) => state.session)
  const logout = useAuthStore((state) => state.logout)

  useEffect(() => {
    if (!session) return
    const checkExpiration = () => {
      if (session.expiresAt <= Date.now()) void logout()
    }
    const timeout = window.setTimeout(
      checkExpiration,
      Math.max(0, session.expiresAt - Date.now())
    )
    window.addEventListener("focus", checkExpiration)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener("focus", checkExpiration)
    }
  }, [session, logout])

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route
              path="/"
              element={
                <main className="flex flex-col items-start gap-4 p-6 sm:p-12">
                  <h1 className="text-xl font-semibold">
                    Olá, {session?.user.name}
                  </h1>
                  <LabelButton
                    variant="outline"
                    render={<Link to="/profile" />}
                    nativeButton={false}
                    role="link"
                  >
                    Meu perfil
                  </LabelButton>
                </main>
              }
            />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>
        <Route
          path="*"
          element={<Navigate to={session ? "/" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}
