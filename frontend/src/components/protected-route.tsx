import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuthStore } from "@/stores/auth"

export function ProtectedRoute() {
  const session = useAuthStore((state) => state.session)
  const location = useLocation()

  if (!session) {
    return (
      <Navigate
        to="/login"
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
  const from: unknown = location.state?.from
  const destination =
    typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//") &&
    !/^\/(login|signup)(?:[/?#]|$)/.test(from)
      ? from
      : "/"

  return session ? <Navigate to={destination} replace /> : <Outlet />
}
