import { Outlet } from "react-router-dom"
import { Header } from "@/components/Header"

export function Layout() {
  return (
    <>
      <Header />
      <div className="px-4 sm:px-12">
        <div className="mx-auto w-full max-w-[1184px]">
          <Outlet />
        </div>
      </div>
    </>
  )
}
