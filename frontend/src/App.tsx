import { useEffect } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Login } from "@/pages/Auth/Login"
import { Signup } from "@/pages/Auth/Signup"
import { Profile } from "@/pages/Profile"
import { Dashboard } from "@/pages/Dashboard"
import { Categories } from "@/pages/Categories"
import { Transactions } from "@/pages/Transactions"
import { Layout } from "@/components/Layout"
import { ProtectedRoute, PublicRoute } from "@/components/protected-route"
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
            <Route path="/" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/transactions" element={<Transactions />} />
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
