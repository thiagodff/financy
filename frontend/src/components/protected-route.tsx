import { Navigate, Outlet, useLocation } from "react-router-dom"
import { Layout } from "@/components/Layout"
import { Login } from "@/pages/Auth/Login"
import { useAuthStore } from "@/stores/auth"

function getSafeRedirect(from: unknown): string | null {
  if (
    typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//") &&
    !/^\/(login|signup)(?:[/?#]|$)/.test(from)
  ) {
    return from
  }

  return null
}

export function RootRoute() {
  const session = useAuthStore((state) => state.session)
  const location = useLocation()

  if (!session) {
    return <Login />
  }

  const destination = getSafeRedirect(location.state?.from)
  if (destination && destination !== "/") {
    return <Navigate to={destination} replace />
  }

  return <Layout />
}

export function ProtectedRoute() {
  const session = useAuthStore((state) => state.session)
  const location = useLocation()

  if (!session) {
    return (
      <Navigate
        to="/"
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  return <Outlet />
}

export function PublicRoute() {
  const session = useAuthStore((state) => state.session)
  const location = useLocation()
  const destination = getSafeRedirect(location.state?.from) ?? "/"

  return session ? <Navigate to={destination} replace /> : <Outlet />
}
