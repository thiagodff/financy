import { useEffect } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Login } from "@/pages/Auth/Login"
import { Signup } from "@/pages/Auth/Signup"
import { AuthLayout } from "@/pages/Auth/components/AuthLayout"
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
        <Route
          path="/login"
          element={session ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/signup"
          element={session ? <Navigate to="/" replace /> : <Signup />}
        />
        <Route
          path="/"
          element={
            session ? (
              <AuthLayout
                title={`Olá, ${session.user.name}`}
                description="Você está conectado à sua conta."
              >
                <p className="text-center text-gray-600">
                  {session.user.email}
                </p>
                <LabelButton variant="outline" onClick={() => void logout()}>
                  Sair da conta
                </LabelButton>
              </AuthLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={session ? "/" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}
