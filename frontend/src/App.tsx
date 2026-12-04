import { useEffect } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Login } from "@/pages/Auth/Login"
import { Signup } from "@/pages/Auth/Signup"
import { Profile } from "@/pages/Profile"
import { Dashboard } from "@/pages/Dashboard"
import { Categories } from "@/pages/Categories"
import { Transactions } from "@/pages/Transactions"
import { Layout } from "@/components/Layout"
import {
  ProtectedRoute,
  PublicRoute,
  RootRoute,
} from "@/components/protected-route"
import { hasValidRefreshToken, useAuthStore } from "@/stores/auth"

const REFRESH_BUFFER_MS = 60_000

export default function App() {
  const session = useAuthStore((state) => state.session)
  const logout = useAuthStore((state) => state.logout)
  const refreshSession = useAuthStore((state) => state.refreshSession)

  useEffect(() => {
    if (!session) return

    const canRefresh = hasValidRefreshToken(session)
    const targetTime = canRefresh
      ? session.expiresAt - REFRESH_BUFFER_MS
      : session.expiresAt

    const handleSessionCheck = () => {
      if (Date.now() < targetTime) return
      if (hasValidRefreshToken(session)) {
        void refreshSession()
      } else {
        void logout()
      }
    }

    const timeout = window.setTimeout(
      handleSessionCheck,
      Math.max(0, targetTime - Date.now())
    )
    window.addEventListener("focus", handleSessionCheck)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener("focus", handleSessionCheck)
    }
  }, [session, logout, refreshSession])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRoute />}>
          <Route index element={<Dashboard />} />
        </Route>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/transactions" element={<Transactions />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
