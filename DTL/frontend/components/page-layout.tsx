import type { ReactNode } from "react"
import { Sidebar, BottomNav } from "./navigation"

export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="md:ml-64 pb-20 md:pb-6">{children}</main>
      <BottomNav />
    </div>
  )
}
