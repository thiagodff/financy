import { Link, NavLink } from "react-router-dom"
import logo from "@/assets/logo.svg"
import logoIcon from "@/assets/logo-icon.svg"
import { UserAvatar } from "@/components/user-avatar"
import { useAuthStore } from "@/stores/auth"
import { cn } from "@/lib/utils"

const focusClass =
  "rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-base"

export function Header() {
  const user = useAuthStore((state) => state.session?.user)

  return (
    <header className="h-[69px] border-b border-gray-200 bg-white">
      <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-12">
        <Link
          to="/"
          aria-label="Financy — início"
          className={cn(focusClass, "justify-self-start")}
        >
          <img
            src={logo}
            alt="Financy"
            className="hidden h-6 w-[100px] sm:block"
          />
          <img src={logoIcon} alt="" className="size-6 sm:hidden" />
        </Link>
        <nav
          aria-label="Navegação principal"
          className="flex items-center justify-center gap-3 text-xs leading-5 text-gray-600 sm:gap-5 sm:text-sm"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              cn(
                focusClass,
                "hover:text-brand-base",
                isActive && "font-medium text-brand-base"
              )
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/transactions"
            className={({ isActive }) =>
              cn(
                focusClass,
                "hover:text-brand-base",
                isActive && "font-medium text-brand-base"
              )
            }
          >
            Transações
          </NavLink>
          <NavLink
            to="/categories"
            className={({ isActive }) =>
              cn(
                focusClass,
                "hover:text-brand-base",
                isActive && "font-medium text-brand-base"
              )
            }
          >
            Categorias
          </NavLink>
        </nav>
        <Link
          to="/profile"
          aria-label="Meu perfil"
          className={cn(focusClass, "justify-self-end rounded-full")}
        >
          <UserAvatar name={user?.name ?? ""} />
        </Link>
      </div>
    </header>
  )
}
