import type { ReactNode } from "react"
import { Link as RouterLink } from "react-router-dom"
import type { LucideIcon } from "lucide-react"
import logo from "@/assets/logo.svg"
import { LabelButton } from "@/components/label-button"

export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <main className="flex min-h-screen flex-col items-center gap-8 px-4 py-8 sm:p-12">
      <img src={logo} alt="Financy" width={134} height={32} />
      <section
        aria-labelledby="auth-title"
        className="flex w-full max-w-md flex-col gap-8 rounded-xl border border-gray-200 bg-white p-6 sm:p-8"
      >
        <header className="space-y-1 text-center">
          <h1 id="auth-title" className="text-xl leading-7 font-bold">
            {title}
          </h1>
          <p className="text-base leading-6 text-gray-600">{description}</p>
        </header>
        {children}
      </section>
    </main>
  )
}

export function AuthAlternative({
  prompt,
  to,
  label,
  icon,
}: {
  prompt: string
  to: string
  label: string
  icon: LucideIcon
}) {
  return (
    <>
      <div className="flex items-center gap-3 text-sm leading-5 text-gray-500">
        <span className="h-px flex-1 bg-gray-300" />
        <span>ou</span>
        <span className="h-px flex-1 bg-gray-300" />
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-center text-sm leading-5 text-gray-600">{prompt}</p>
        <LabelButton
          variant="outline"
          icon={icon}
          render={<RouterLink to={to} />}
          nativeButton={false}
          role="link"
          className="w-full"
        >
          {label}
        </LabelButton>
      </div>
    </>
  )
}
